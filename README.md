# raipod

A type-safe fullstack monorepo: a Go API and a React SPA, wired so the compiler catches
contract drift between them.

- **Backend** (`backend/`): Go, chi + Huma (OpenAPI 3.1), Postgres (pgx, sqlc, Atlas), Redis cache, S3 (AWS SDK v2), OpenTelemetry.
- **Frontend** (`frontend/`): React, Vite, TypeScript (strict), TanStack Router/Query/Form, Zod, Tailwind v4, Base UI, generated client via Hey API.

```
backend/db/schema.sql -> sqlc -> Go structs + Huma tags -> api/openapi.yaml -> hey-api -> React
```

## Prerequisites

Go (version in `backend/go.mod`), Node 24 + pnpm, Docker (with Compose), `make`, `curl`.

## Quick start

```sh
make setup       # installs pinned tools into backend/bin, pnpm install, creates .env files
make infra-up    # postgres, redis, minio (+ bucket)
make check       # generate, lint, test everything (tests start their own containers)
make dev         # infra + API on :8080 + web on :3000 (applies migrations first)
```

Open http://localhost:3000, create a user, then open it twice: the second read is served
from Redis (look for `user cache hit` in the API logs, with a `trace_id`).

## Everyday commands

| | |
| --- | --- |
| `make help` | all root targets (`make -C backend help` for backend ones) |
| `make generate` | regenerate sqlc, `openapi.yaml`, then the frontend client |
| `make check` | what "done" means; CI runs it plus `migrate-lint` and `e2e` |
| `make e2e` | Playwright against the real stack |
| `make -C backend migrate-diff name=add_x` | new migration from `db/schema.sql` |

Generated files are committed and CI fails if they are stale. After changing the schema or
API, run `make generate` and commit the result.

## Working with AI agents

`AGENTS.md` (root, `backend/`, `frontend/`) holds the conventions; `CLAUDE.md` just imports it.
Skills in `.agents/skills` (`add-feature`) and per-app `.claude/skills` guide common changes.
The `users` feature is the template to copy on both sides.

## Notes

- If tests fail to start containers under SELinux, `make test` already sets
  `TESTCONTAINERS_RYUK_CONTAINER_PRIVILEGED=true`.
- MinIO no longer publishes images to Docker Hub/Quay; compose uses Chainguard's public build.
- Atlas runs the Apache-2.0 community binary (`migrate lint` works; no `--dry-run`).
