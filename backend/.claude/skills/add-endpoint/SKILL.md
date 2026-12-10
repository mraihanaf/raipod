---
name: add-endpoint
description: Use when adding or changing a single HTTP endpoint in the Go backend (new Huma operation, new field in a request/response struct, new error response) without creating a whole new feature. For a new table plus UI use add-feature. For schema-only changes use add-migration.
---

# Add or change a backend endpoint

Work in `backend/`. Never edit `internal/db`, `api/openapi.yaml` or `db/migrations`.

## Critical steps

1. **Need new data?** Add a query to `db/queries/<feature>.sql` (and schema change via the
   `add-migration` skill). Run `make generate`.
2. **Service method** in `features/<x>/service.go`: take `ctx` first, return domain sentinels
   wrapped with context (`fmt.Errorf("get order %d: %w", id, err)`), never HTTP types.
3. **Handler** in `handler.go`: add input/output structs with validation TAGS
   (`minLength`, `maxLength`, `format:"email"`, `enum`, `minimum`), then `huma.Register` with:
   - explicit kebab-case `OperationID` (`archive-user`): it becomes a frontend function name
   - `Method`, `Path`, `Summary`, `Tags`, `DefaultStatus` if not 200
   - `Errors: []int{...}` listing every status it can return (Huma adds 422 and 500)
   - `return nil, httpx.ToHuma(ctx, h.log, err)` for every error
4. **New domain error?** Add a sentinel in `errors.go` (`httpx.NewDomainError(kind, msg)`).
5. **Cache?** Keys only via `keys.go`; Redis failures warn and fall back to Postgres; writes invalidate.

## Tests (required)

- `service_test.go`: real containers, table-driven, `t.Parallel()`.
- `handler_test.go`: `humatest`, assert status AND problem+json shape for 404/409/422.

## Contract check

Run `make generate` and read the `api/openapi.yaml` diff. Renaming or removing a field is a
breaking change: it must surface as a TypeScript error in the frontend (fix those too).

## Finish

Run `make check` and fix until green.
