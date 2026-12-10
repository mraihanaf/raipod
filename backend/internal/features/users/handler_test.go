package users_test

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"strings"
	"testing"

	"github.com/danielgtaylor/huma/v2/humatest"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/features/users"
	rediscache "github.com/raipod/raipod/backend/internal/platform/redis"
)

func newAPI(t *testing.T) humatest.TestAPI {
	t.Helper()
	q := db.New(env.NewPool(t))
	log := slog.New(slog.DiscardHandler)
	svc := users.NewService(q, rediscache.NewCache[db.User](env.Redis, env.Prefix(t)), log)
	_, api := humatest.New(t)
	users.Register(api, svc, log)
	return api
}

type problem struct {
	Status int `json:"status"`
	Errors []struct {
		Location string `json:"location"`
	} `json:"errors"`
}

func TestCreateUserHTTP(t *testing.T) {
	t.Parallel()
	tests := []struct {
		name       string
		body       map[string]any
		wantStatus int
		wantLoc    string
	}{
		{name: "created", body: map[string]any{"email": "ok@example.com", "name": "Ok", "role": "member"}, wantStatus: http.StatusCreated},
		{name: "invalid email", body: map[string]any{"email": "nope", "name": "X", "role": "member"}, wantStatus: http.StatusUnprocessableEntity, wantLoc: "body.email"},
		{name: "empty name", body: map[string]any{"email": "a@example.com", "name": "", "role": "member"}, wantStatus: http.StatusUnprocessableEntity, wantLoc: "body.name"},
		{name: "bad role", body: map[string]any{"email": "a@example.com", "name": "A", "role": "root"}, wantStatus: http.StatusUnprocessableEntity, wantLoc: "body.role"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			api := newAPI(t)
			resp := api.Post("/users", tt.body)
			if resp.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d; body=%s", resp.Code, tt.wantStatus, resp.Body)
			}
			if tt.wantLoc == "" {
				return
			}
			if ct := resp.Header().Get("Content-Type"); !strings.HasPrefix(ct, "application/problem+json") {
				t.Errorf("content-type = %q", ct)
			}
			var p problem
			if err := json.Unmarshal(resp.Body.Bytes(), &p); err != nil || len(p.Errors) == 0 || p.Errors[0].Location != tt.wantLoc {
				t.Errorf("problem = %+v (%v), want location %q", p, err, tt.wantLoc)
			}
		})
	}
}

func TestUserLifecycleHTTP(t *testing.T) {
	t.Parallel()
	api := newAPI(t)
	body := map[string]any{"email": "life@example.com", "name": "Life", "role": "admin"}

	resp := api.Post("/users", body)
	if resp.Code != http.StatusCreated {
		t.Fatalf("create = %d %s", resp.Code, resp.Body)
	}
	var created users.User
	if err := json.Unmarshal(resp.Body.Bytes(), &created); err != nil {
		t.Fatal(err)
	}
	// Timestamps must be UTC ("Z"): the generated Zod datetime validator rejects offsets.
	var raw struct {
		CreatedAt string `json:"createdAt"`
	}
	if err := json.Unmarshal(resp.Body.Bytes(), &raw); err != nil || !strings.HasSuffix(raw.CreatedAt, "Z") {
		t.Errorf("createdAt = %q (%v), want UTC with Z suffix", raw.CreatedAt, err)
	}

	if dup := api.Post("/users", body); dup.Code != http.StatusConflict {
		t.Errorf("duplicate = %d, want 409", dup.Code)
	}

	path := "/users/" + itoa(created.ID)
	if got := api.Get(path); got.Code != http.StatusOK {
		t.Errorf("get = %d", got.Code)
	}
	if patch := api.Patch(path, map[string]any{"name": "Changed"}); patch.Code != http.StatusOK || !strings.Contains(patch.Body.String(), "Changed") {
		t.Errorf("patch = %d %s", patch.Code, patch.Body)
	}
	if list := api.Get("/users?limit=1"); list.Code != http.StatusOK || !strings.Contains(list.Body.String(), "life@example.com") {
		t.Errorf("list = %d %s", list.Code, list.Body)
	}
	if del := api.Delete(path); del.Code != http.StatusNoContent {
		t.Errorf("delete = %d", del.Code)
	}
	if gone := api.Get(path); gone.Code != http.StatusNotFound {
		t.Errorf("get after delete = %d, want 404", gone.Code)
	}
}

func TestNotFoundHTTP(t *testing.T) {
	t.Parallel()
	api := newAPI(t)
	for _, tc := range []struct{ method, path string }{
		{http.MethodGet, "/users/12345"},
		{http.MethodDelete, "/users/12345"},
	} {
		resp := api.Do(tc.method, tc.path)
		if resp.Code != http.StatusNotFound {
			t.Errorf("%s %s = %d, want 404", tc.method, tc.path, resp.Code)
		}
	}
	if resp := api.Patch("/users/12345", map[string]any{"name": "x"}); resp.Code != http.StatusNotFound {
		t.Errorf("patch = %d, want 404", resp.Code)
	}
	if resp := api.Get("/users/0"); resp.Code != http.StatusUnprocessableEntity {
		t.Errorf("get id=0 = %d, want 422", resp.Code)
	}
}

func itoa(n int64) string {
	b, _ := json.Marshal(n) //nolint:errchkjson // int64 always marshals
	return string(b)
}
