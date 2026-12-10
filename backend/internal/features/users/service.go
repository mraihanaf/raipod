// Package users is the golden-template feature: copy it when adding a new one.
package users

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"strings"

	"github.com/jackc/pgx/v5"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/platform/postgres"
	rediscache "github.com/raipod/raipod/backend/internal/platform/redis"
)

// Service holds the users business logic. Redis is a cache only: any cache failure is
// logged and the request falls back to Postgres.
type Service struct {
	q     db.Querier
	cache *rediscache.Cache[db.User]
	log   *slog.Logger
}

// NewService wires a Service.
func NewService(q db.Querier, cache *rediscache.Cache[db.User], log *slog.Logger) *Service {
	return &Service{q: q, cache: cache, log: log}
}

// CreateInput is the data needed to create a user.
type CreateInput struct {
	Email string
	Name  string
	Role  db.UserRole
}

// UpdateInput holds optional changes; nil fields are left untouched.
type UpdateInput struct {
	Email *string
	Name  *string
	Role  *db.UserRole
}

// Page is one keyset-paginated page of users.
type Page struct {
	Items      []db.User
	NextCursor *int64
}

// CreateUser inserts a user.
func (s *Service) CreateUser(ctx context.Context, in CreateInput) (db.User, error) {
	u, err := s.q.CreateUser(ctx, db.CreateUserParams{
		Email: normalizeEmail(in.Email),
		Name:  in.Name,
		Role:  in.Role,
	})
	if err != nil {
		if postgres.IsUniqueViolation(err) {
			return db.User{}, fmt.Errorf("create user %q: %w", in.Email, ErrEmailTaken)
		}
		return db.User{}, fmt.Errorf("create user %q: %w", in.Email, err)
	}
	return u, nil
}

// GetUser returns a user, preferring the cache.
func (s *Service) GetUser(ctx context.Context, id int64) (db.User, error) {
	key := userKey(id)
	cached, hit, err := s.cache.Get(ctx, key)
	switch {
	case err != nil:
		s.log.WarnContext(ctx, "user cache get failed; falling back to postgres", slog.Any("error", err))
	case hit:
		s.log.InfoContext(ctx, "user cache hit", slog.Int64("user_id", id))
		return cached, nil
	}

	u, err := s.q.GetUser(ctx, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return db.User{}, fmt.Errorf("get user %d: %w", id, ErrNotFound)
		}
		return db.User{}, fmt.Errorf("get user %d: %w", id, err)
	}
	s.log.InfoContext(ctx, "user cache miss", slog.Int64("user_id", id))
	if err := s.cache.Set(ctx, key, u, userTTL); err != nil {
		s.log.WarnContext(ctx, "user cache set failed", slog.Any("error", err))
	}
	return u, nil
}

// ListUsers returns up to limit users with id > after (keyset pagination).
func (s *Service) ListUsers(ctx context.Context, after int64, limit int32) (Page, error) {
	rows, err := s.q.ListUsers(ctx, db.ListUsersParams{AfterID: after, PageSize: limit + 1})
	if err != nil {
		return Page{}, fmt.Errorf("list users after %d: %w", after, err)
	}
	page := Page{Items: rows}
	if len(rows) > int(limit) {
		page.Items = rows[:limit]
		next := page.Items[len(page.Items)-1].ID
		page.NextCursor = &next
	}
	return page, nil
}

// UpdateUser applies the non-nil fields of in.
func (s *Service) UpdateUser(ctx context.Context, id int64, in UpdateInput) (db.User, error) {
	params := db.UpdateUserParams{ID: id, Name: in.Name, Role: in.Role}
	if in.Email != nil {
		e := normalizeEmail(*in.Email)
		params.Email = &e
	}
	u, err := s.q.UpdateUser(ctx, params)
	if err != nil {
		switch {
		case errors.Is(err, pgx.ErrNoRows):
			return db.User{}, fmt.Errorf("update user %d: %w", id, ErrNotFound)
		case postgres.IsUniqueViolation(err):
			return db.User{}, fmt.Errorf("update user %d: %w", id, ErrEmailTaken)
		default:
			return db.User{}, fmt.Errorf("update user %d: %w", id, err)
		}
	}
	s.invalidate(ctx, id)
	return u, nil
}

// DeleteUser removes a user.
func (s *Service) DeleteUser(ctx context.Context, id int64) error {
	n, err := s.q.DeleteUser(ctx, id)
	if err != nil {
		return fmt.Errorf("delete user %d: %w", id, err)
	}
	if n == 0 {
		return fmt.Errorf("delete user %d: %w", id, ErrNotFound)
	}
	s.invalidate(ctx, id)
	return nil
}

func (s *Service) invalidate(ctx context.Context, id int64) {
	if err := s.cache.Delete(ctx, userKey(id)); err != nil {
		s.log.WarnContext(ctx, "user cache invalidate failed", slog.Any("error", err))
	}
}

func normalizeEmail(e string) string {
	return strings.ToLower(strings.TrimSpace(e))
}
