package app

import (
	"context"
	"errors"
	"fmt"
	"log/slog"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/features/users"
	"github.com/raipod/raipod/backend/internal/platform/postgres"
	rediscache "github.com/raipod/raipod/backend/internal/platform/redis"
	"github.com/raipod/raipod/backend/internal/platform/storage"
)

// Deps is every long-lived dependency, constructed by hand in NewDeps.
type Deps struct {
	Log     *slog.Logger
	Pool    *pgxpool.Pool
	Redis   *rediscache.Client
	Storage *storage.Client
	Users   *users.Service
}

// NewDeps connects to infrastructure and builds services.
func NewDeps(ctx context.Context, cfg Config, log *slog.Logger) (*Deps, error) {
	pool, err := postgres.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("init postgres: %w", err)
	}
	rdb, err := rediscache.NewClient(cfg.RedisURL)
	if err != nil {
		pool.Close()
		return nil, fmt.Errorf("init redis: %w", err)
	}
	store, err := storage.New(ctx, storage.Config{
		Endpoint:  cfg.S3Endpoint,
		Region:    cfg.S3Region,
		Bucket:    cfg.S3Bucket,
		AccessKey: cfg.S3AccessKey,
		SecretKey: cfg.S3SecretKey,
	})
	if err != nil {
		pool.Close()
		return nil, errors.Join(fmt.Errorf("init storage: %w", err), rdb.Close())
	}

	return &Deps{
		Log:     log,
		Pool:    pool,
		Redis:   rdb,
		Storage: store,
		Users:   users.NewService(db.New(pool), rediscache.NewCache[db.User](rdb, "raipod:"), log),
	}, nil
}

// Ready pings Postgres and Redis.
func (d *Deps) Ready(ctx context.Context) error {
	if err := d.Pool.Ping(ctx); err != nil {
		return fmt.Errorf("postgres: %w", err)
	}
	if err := d.Redis.Ping(ctx); err != nil {
		return fmt.Errorf("redis: %w", err)
	}
	return nil
}

// Close releases connections.
func (d *Deps) Close() {
	d.Pool.Close()
	if err := d.Redis.Close(); err != nil {
		d.Log.Warn("close redis", slog.Any("error", err))
	}
}
