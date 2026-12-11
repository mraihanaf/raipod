# Backend steps for a new feature

Work in `backend/`. Template: `internal/features/users`.

## 1. Schema + migration
- Edit `db/schema.sql` only (it is the source of truth).
- `make migrate-diff name=add_orders` (needs Docker for Atlas' dev database).
- Check `db/migrations/*.sql` looks right; `make migrate-lint`.

## 2. Queries
- `db/queries/orders.sql`: create, get, list (keyset: `WHERE id > @after_id ORDER BY id LIMIT @page_size`),
  update (`sqlc.narg` + `COALESCE` for optional fields), delete (`:execrows`).
- `make generate` creates `internal/db` (do not edit).

## 3. Feature package `internal/features/orders`
- `errors.go`: `ErrNotFound`, `ErrConflict`... via `httpx.NewDomainError(kind, msg)`.
- `keys.go`: `orderKey(id int64) string` and a TTL constant (only if you cache).
- `service.go`: `NewService(q db.Querier, cache *rediscache.Cache[db.Order], log *slog.Logger)`.
  Wrap every error with context. Map `pgx.ErrNoRows` -> `ErrNotFound`,
  `postgres.IsUniqueViolation` -> conflict. Writes invalidate the cache; cache failures only warn.
- `handler.go`: DTO structs with validation tags (`json`, `minLength`, `maxLength`, `format`,
  `enum`, `minimum`); `Register(api, svc, log)` with explicit `OperationID`, `Errors`, `Tags`;
  handlers return `httpx.ToHuma(ctx, log, err)`.
- Tests: `service_test.go` (TestMain with `testutil.Start`, table-driven, `t.Parallel()`) and
  `handler_test.go` (`humatest`: success, 404, 409, 422 with `errors[].location`).

## 4. Wire up
- `app/deps.go`: add the service to `Deps` and `NewDeps`.
- `app/server.go`: call `orders.Register(...)` in `registerAPI` (and keep `DumpOpenAPI` working
  without infrastructure: it passes a nil service, so `Register` must only store `svc`, never call it).

## 5. Verify
`make -C backend check` (generate -> generated-diff -> lint -> test). Rename-safety: a changed
JSON field must show up in `api/openapi.yaml` after `make generate`.
