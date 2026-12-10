package users_test

import (
	"context"
	"errors"
	"log/slog"
	"os"
	"testing"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/features/users"
	rediscache "github.com/raipod/raipod/backend/internal/platform/redis"
	"github.com/raipod/raipod/backend/internal/testutil"
)

var env *testutil.Env

func TestMain(m *testing.M) { os.Exit(runMain(m)) }

func runMain(m *testing.M) int {
	ctx := context.Background()
	e, err := testutil.Start(ctx)
	if err != nil {
		slog.Error("start test containers", slog.Any("error", err))
		return 1
	}
	env = e
	defer func() {
		if err := e.Stop(ctx); err != nil {
			slog.Error("stop test containers", slog.Any("error", err))
		}
	}()
	return m.Run()
}

type fixture struct {
	svc *users.Service
	q   *db.Queries
}

func newFixture(t *testing.T) fixture {
	t.Helper()
	q := db.New(env.NewPool(t))
	cache := rediscache.NewCache[db.User](env.Redis, env.Prefix(t))
	return fixture{svc: users.NewService(q, cache, slog.New(slog.DiscardHandler)), q: q}
}

func TestCreateUser(t *testing.T) {
	t.Parallel()
	tests := []struct {
		name      string
		seed      string
		in        users.CreateInput
		wantEmail string
		wantErr   error
	}{
		{name: "creates", in: users.CreateInput{Email: "a@example.com", Name: "A", Role: db.UserRoleAdmin}, wantEmail: "a@example.com"},
		{name: "lowercases email", in: users.CreateInput{Email: " Mixed@Example.COM ", Name: "M", Role: db.UserRoleMember}, wantEmail: "mixed@example.com"},
		{name: "duplicate email", seed: "dup@example.com", in: users.CreateInput{Email: "DUP@example.com", Name: "D", Role: db.UserRoleMember}, wantErr: users.ErrEmailTaken},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			f := newFixture(t)
			if tt.seed != "" {
				testutil.CreateUser(t, f.q, tt.seed)
			}
			got, err := f.svc.CreateUser(t.Context(), tt.in)
			if !errors.Is(err, tt.wantErr) {
				t.Fatalf("err = %v, want %v", err, tt.wantErr)
			}
			if tt.wantErr == nil && got.Email != tt.wantEmail {
				t.Errorf("email = %q, want %q", got.Email, tt.wantEmail)
			}
		})
	}
}

func TestGetUser(t *testing.T) {
	t.Parallel()

	t.Run("not found", func(t *testing.T) {
		t.Parallel()
		f := newFixture(t)
		if _, err := f.svc.GetUser(t.Context(), 999); !errors.Is(err, users.ErrNotFound) {
			t.Fatalf("err = %v, want ErrNotFound", err)
		}
	})

	t.Run("second read is served from cache", func(t *testing.T) {
		t.Parallel()
		f := newFixture(t)
		u := testutil.CreateUser(t, f.q, "cached@example.com")
		if _, err := f.svc.GetUser(t.Context(), u.ID); err != nil {
			t.Fatal(err)
		}
		// Remove the row behind the service's back: only the cache can answer now.
		if _, err := f.q.DeleteUser(t.Context(), u.ID); err != nil {
			t.Fatal(err)
		}
		got, err := f.svc.GetUser(t.Context(), u.ID)
		if err != nil {
			t.Fatalf("expected cache hit, got %v", err)
		}
		if got.ID != u.ID {
			t.Errorf("id = %d, want %d", got.ID, u.ID)
		}
	})

	t.Run("redis down falls back to postgres", func(t *testing.T) {
		t.Parallel()
		q := db.New(env.NewPool(t))
		dead, err := rediscache.NewClient("redis://127.0.0.1:1/0")
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { _ = dead.Close() })
		svc := users.NewService(q, rediscache.NewCache[db.User](dead, "x:"), slog.New(slog.DiscardHandler))
		u := testutil.CreateUser(t, q, "fallback@example.com")
		got, err := svc.GetUser(t.Context(), u.ID)
		if err != nil {
			t.Fatalf("expected postgres fallback, got %v", err)
		}
		if got.Email != u.Email {
			t.Errorf("email = %q, want %q", got.Email, u.Email)
		}
	})
}

func TestUpdateUser(t *testing.T) {
	t.Parallel()
	newName := "Renamed"
	tests := []struct {
		name    string
		id      func(a, b db.User) int64
		in      func(b db.User) users.UpdateInput
		wantErr error
	}{
		{name: "updates name", id: func(a, _ db.User) int64 { return a.ID }, in: func(db.User) users.UpdateInput { return users.UpdateInput{Name: &newName} }},
		{name: "unknown id", id: func(_, _ db.User) int64 { return 9999 }, in: func(db.User) users.UpdateInput { return users.UpdateInput{Name: &newName} }, wantErr: users.ErrNotFound},
		{name: "email taken", id: func(a, _ db.User) int64 { return a.ID }, in: func(b db.User) users.UpdateInput { return users.UpdateInput{Email: &b.Email} }, wantErr: users.ErrEmailTaken},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			f := newFixture(t)
			a := testutil.CreateUser(t, f.q, "a@example.com")
			b := testutil.CreateUser(t, f.q, "b@example.com")
			// Warm the cache so we can prove invalidation.
			if _, err := f.svc.GetUser(t.Context(), a.ID); err != nil {
				t.Fatal(err)
			}
			got, err := f.svc.UpdateUser(t.Context(), tt.id(a, b), tt.in(b))
			if !errors.Is(err, tt.wantErr) {
				t.Fatalf("err = %v, want %v", err, tt.wantErr)
			}
			if tt.wantErr != nil {
				return
			}
			if got.Name != newName {
				t.Errorf("name = %q", got.Name)
			}
			fresh, err := f.svc.GetUser(t.Context(), a.ID)
			if err != nil || fresh.Name != newName {
				t.Errorf("cache not invalidated: %+v, %v", fresh, err)
			}
		})
	}
}

func TestDeleteUser(t *testing.T) {
	t.Parallel()
	f := newFixture(t)
	u := testutil.CreateUser(t, f.q, "gone@example.com")
	if _, err := f.svc.GetUser(t.Context(), u.ID); err != nil {
		t.Fatal(err)
	}
	if err := f.svc.DeleteUser(t.Context(), u.ID); err != nil {
		t.Fatal(err)
	}
	if _, err := f.svc.GetUser(t.Context(), u.ID); !errors.Is(err, users.ErrNotFound) {
		t.Errorf("after delete err = %v, want ErrNotFound", err)
	}
	if err := f.svc.DeleteUser(t.Context(), u.ID); !errors.Is(err, users.ErrNotFound) {
		t.Errorf("second delete err = %v, want ErrNotFound", err)
	}
}

func TestListUsers(t *testing.T) {
	t.Parallel()
	f := newFixture(t)
	for _, e := range []string{"1@example.com", "2@example.com", "3@example.com"} {
		testutil.CreateUser(t, f.q, e)
	}
	p1, err := f.svc.ListUsers(t.Context(), 0, 2)
	if err != nil || len(p1.Items) != 2 || p1.NextCursor == nil {
		t.Fatalf("page1 = %+v, %v", p1, err)
	}
	p2, err := f.svc.ListUsers(t.Context(), *p1.NextCursor, 2)
	if err != nil || len(p2.Items) != 1 || p2.NextCursor != nil {
		t.Fatalf("page2 = %+v, %v", p2, err)
	}
}
