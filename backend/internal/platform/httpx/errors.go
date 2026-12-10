// Package httpx holds HTTP plumbing shared by all features: middleware and the single
// place where domain errors are translated into RFC 9457 problem+json responses.
package httpx

import (
	"context"
	"errors"
	"log/slog"

	"github.com/danielgtaylor/huma/v2"
)

// Kind classifies a domain error so ToHuma can pick an HTTP status.
type Kind int

// Error kinds. Values start at 1 so the zero value is never a valid kind.
const (
	KindNotFound Kind = iota + 1
	KindConflict
	KindInvalid
)

// DomainError is a sentinel-friendly error carrying a Kind and a client-safe message.
// Features declare their sentinels as package-level vars (see features/users/errors.go)
// and wrap them with context using fmt.Errorf("...: %w", err).
type DomainError struct {
	Kind Kind
	Msg  string
}

// NewDomainError builds a DomainError.
func NewDomainError(kind Kind, msg string) *DomainError {
	return &DomainError{Kind: kind, Msg: msg}
}

func (e *DomainError) Error() string { return e.Msg }

// ToHuma converts any error returned by a service into a Huma error. Unknown errors are
// logged and reported as an opaque 500 so internals never leak to clients.
func ToHuma(ctx context.Context, log *slog.Logger, err error) error {
	var se huma.StatusError
	if errors.As(err, &se) {
		return se
	}

	var de *DomainError
	if errors.As(err, &de) {
		switch de.Kind {
		case KindNotFound:
			return huma.Error404NotFound(de.Msg)
		case KindConflict:
			return huma.Error409Conflict(de.Msg)
		case KindInvalid:
			return huma.Error422UnprocessableEntity(de.Msg)
		}
	}

	log.ErrorContext(ctx, "unhandled error", slog.Any("error", err))
	return huma.Error500InternalServerError("internal server error")
}
