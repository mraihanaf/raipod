package redis

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

// Cache is a typed JSON cache. Every entry has a TTL; there is deliberately no
// way to store a value without one.
type Cache[T any] struct {
	client *Client
	prefix string
}

// NewCache returns a cache whose keys are all prefixed with prefix (e.g. "myapp:").
func NewCache[T any](client *Client, prefix string) *Cache[T] {
	return &Cache[T]{client: client, prefix: prefix}
}

// Get returns (value, true, nil) on a hit and (zero, false, nil) on a miss.
// Only real failures (network, corrupt payload) produce an error.
func (c *Cache[T]) Get(ctx context.Context, key string) (T, bool, error) {
	var zero T
	raw, err := c.client.rdb.Get(ctx, c.prefix+key).Bytes()
	if errors.Is(err, redis.Nil) {
		return zero, false, nil
	}
	if err != nil {
		return zero, false, fmt.Errorf("redis get %q: %w", key, err)
	}
	var v T
	if err := json.Unmarshal(raw, &v); err != nil {
		return zero, false, fmt.Errorf("decode cached %q: %w", key, err)
	}
	return v, true, nil
}

// Set stores v under key for ttl. A non-positive ttl is rejected.
func (c *Cache[T]) Set(ctx context.Context, key string, v T, ttl time.Duration) error {
	if ttl <= 0 {
		return fmt.Errorf("redis set %q: ttl must be positive, got %s", key, ttl)
	}
	raw, err := json.Marshal(v)
	if err != nil {
		return fmt.Errorf("encode cache value %q: %w", key, err)
	}
	if err := c.client.rdb.Set(ctx, c.prefix+key, raw, ttl).Err(); err != nil {
		return fmt.Errorf("redis set %q: %w", key, err)
	}
	return nil
}

// Delete removes key. Deleting a missing key is not an error.
func (c *Cache[T]) Delete(ctx context.Context, key string) error {
	if err := c.client.rdb.Del(ctx, c.prefix+key).Err(); err != nil {
		return fmt.Errorf("redis del %q: %w", key, err)
	}
	return nil
}
