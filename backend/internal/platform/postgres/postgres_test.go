package postgres_test

import (
	"context"
	"errors"
	"log/slog"
	"os"
	"testing"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/platform/postgres"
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
	defer func() { _ = e.Stop(ctx) }()
	return m.Run()
}

func TestWithTx(t *testing.T) {
	t.Parallel()
	errBoom := errors.New("boom")
	tests := []struct {
		name      string
		fn        func(q *db.Queries) error
		wantErr   error
		wantCount int
	}{
		{name: "commits", fn: func(q *db.Queries) error {
			_, err := q.CreateUser(context.Background(), db.CreateUserParams{Email: "a@example.com", Name: "A", Role: db.UserRoleMember})
			return err
		}, wantCount: 1},
		{name: "rolls back on error", fn: func(q *db.Queries) error {
			if _, err := q.CreateUser(context.Background(), db.CreateUserParams{Email: "b@example.com", Name: "B", Role: db.UserRoleMember}); err != nil {
				return err
			}
			return errBoom
		}, wantErr: errBoom, wantCount: 0},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			pool := env.NewPool(t)
			if err := postgres.WithTx(t.Context(), pool, tt.fn); !errors.Is(err, tt.wantErr) {
				t.Fatalf("err = %v, want %v", err, tt.wantErr)
			}
			rows, err := db.New(pool).ListUsers(t.Context(), db.ListUsersParams{PageSize: 10})
			if err != nil || len(rows) != tt.wantCount {
				t.Errorf("rows = %d (%v), want %d", len(rows), err, tt.wantCount)
			}
		})
	}
}
