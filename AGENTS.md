# raipod: agent guide

Type-safe fullstack monorepo: a Go API (chi + Huma, Postgres, Redis, S3) and a React SPA
(Vite, TanStack Router/Query/Form, Tailwind, Base UI). Types flow one way from the database
to the UI, so a backend change that breaks the frontend fails the build instead of production.

## Definition of done

**`make check` passes.** Not "it compiles", not "the tests I wrote pass". Run it, read the
failures, fix, repeat. (`make check` needs Docker: tests use real Postgres/Redis containers.)

## Commands

| Command | Does |
| --- | --- |
| `make setup` | install pinned tools + `pnpm install` + create `.env` files |
| `make infra-up` / `infra-down` | docker compose: postgres, redis, minio |
| `make dev` | infra + API (:8080) + Vite (:3000) |
| `make generate` | backend (sqlc, openapi.yaml) THEN frontend client. Order matters |
| `make check` | backend check, then frontend check |
| `make e2e` | stack + Playwright |
| `make help` | list targets (also `make -C backend help`) |

## Generated files: NEVER edit by hand

- `backend/internal/db` (sqlc)
- `backend/db/migrations` (atlas)
- `backend/api/openapi.yaml` (dumped from Huma)
- `frontend/src/api/gen` (hey-api)
- `frontend/src/routeTree.gen.ts` (TanStack Router)

Wrong output? Fix the SOURCE (schema, queries, Go structs/tags, config) and run
`make generate`. Generated files are committed; CI fails if they are stale, so commit them
together with their source.

## Source-of-truth chain

```
backend/db/schema.sql -> sqlc -> Go structs + Huma tags -> api/openapi.yaml -> hey-api -> React
```

Validation rules live in Huma struct tags (`minLength`, `format:"email"`, `enum`...) and reach
the frontend as generated Zod schemas. Never re-declare them by hand on either side.

## Add a feature end to end (e.g. `orders`)

Use the `add-feature` skill (`.claude/skills/add-feature`). In short:

1. Edit `backend/db/schema.sql`; `make -C backend migrate-diff name=add_orders`.
2. Write `backend/db/queries/orders.sql`.
3. Copy `backend/internal/features/users` to `orders`; rename; adapt service, handler
   (explicit kebab-case `OperationID`s), errors, keys, tests.
4. Wire it in `backend/internal/app/deps.go` and `server.go`.
5. `make generate`; read the diff of `api/openapi.yaml` to confirm the contract.
6. Copy `frontend/src/features/users` and `frontend/src/routes/users`; adapt.
   Use generated `*Options` / `*Mutation` and `z*` schemas only.
7. Add tests (service + handler on the backend; form + states on the frontend).
8. `make check` until green.

## Rules that apply everywhere

- Copy `features/users` (backend and frontend). It is the template; do not invent new shapes.
- No new abstraction layers: no DI frameworks, no repository-per-table interfaces, no
  hexagonal folders.
- Do not work around a failing linter or generator with `nolint`, `eslint-disable`,
  `@ts-ignore`, or hand edits. Fix the cause. If the spec/tooling is wrong, stop and say so.
- No secrets in git. Config comes from env (`.env.example` documents every variable).
- Commit generated files with their source in the same change.

## More detail

- Backend: `backend/AGENTS.md` (+ skills `add-endpoint`, `add-migration`)
- Frontend: `frontend/AGENTS.md` (+ skills `add-route`, `add-form`)
