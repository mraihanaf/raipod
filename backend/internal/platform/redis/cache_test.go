package redis_test

import (
	"context"
	"log/slog"
	"os"
	"testing"
	"time"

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
	defer func() { _ = e.Stop(ctx) }()
	return m.Run()
}

type item struct{ N int }

func TestCache(t *testing.T) {
	t.Parallel()
	c := rediscache.NewCache[item](env.Redis, env.Prefix(t))

	if _, ok, err := c.Get(t.Context(), "missing"); ok || err != nil {
		t.Fatalf("miss should be (false, nil), got ok=%v err=%v", ok, err)
	}
	if err := c.Set(t.Context(), "k", item{N: 7}, 0); err == nil {
		t.Error("Set with zero ttl must fail")
	}
	if err := c.Set(t.Context(), "k", item{N: 7}, time.Minute); err != nil {
		t.Fatal(err)
	}
	if v, ok, err := c.Get(t.Context(), "k"); err != nil || !ok || v.N != 7 {
		t.Fatalf("get = %+v ok=%v err=%v", v, ok, err)
	}
	if err := c.Delete(t.Context(), "k"); err != nil {
		t.Fatal(err)
	}
	if _, ok, _ := c.Get(t.Context(), "k"); ok {
		t.Error("expected miss after delete")
	}
}
