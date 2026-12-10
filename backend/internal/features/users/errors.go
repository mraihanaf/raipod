package users

import "github.com/raipod/raipod/backend/internal/platform/httpx"

// Sentinel domain errors. Wrap with context at each layer:
//
//	fmt.Errorf("get user %d: %w", id, ErrNotFound)
//
// httpx.ToHuma maps them to 404/409 problem+json responses.
var (
	ErrNotFound   = httpx.NewDomainError(httpx.KindNotFound, "user not found")
	ErrEmailTaken = httpx.NewDomainError(httpx.KindConflict, "email already registered")
)
