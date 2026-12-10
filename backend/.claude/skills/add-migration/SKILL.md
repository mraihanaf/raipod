---
name: add-migration
description: Use when changing the database schema in the Go backend (add/alter/drop a table, column, index, constraint or enum). Edit db/schema.sql, generate an Atlas migration, regenerate sqlc. Not for application logic or endpoint changes (use add-endpoint).
---

# Change the database schema

`db/schema.sql` is the source of truth. Migrations and `internal/db` are GENERATED.
Never hand-write or edit files in `db/migrations`.

## Critical steps

1. Edit **`db/schema.sql`** to the desired end state (not an ALTER script).
2. Start infra if needed (`make infra-up`); Atlas also needs Docker for its dev database.
3. `make migrate-diff name=<short_snake_case_change>` creates a new file in `db/migrations`
   and updates `atlas.sum`. Open it and sanity-check the SQL.
4. `make migrate-lint`: validates the directory and flags destructive/unsafe changes.
5. Update or add queries in `db/queries/*.sql` if the change affects them.
6. `make generate` regenerates `internal/db` (sqlc) and `api/openapi.yaml`.
7. Fix the Go code that no longer compiles; update tests.
8. `make migrate-up` applies to your local DB to confirm it works.

## Safety rules

- Adding a NOT NULL column to a populated table needs a DEFAULT (or a staged migration).
- Dropping/renaming columns breaks running code: ship code changes first, schema after.
- Enums: adding a value is safe; removing one is not.
- Keep emails lowercased (`CHECK (email = lower(email))` pattern) and unique constraints named.
- Commit `schema.sql`, the new migration, `atlas.sum` and `internal/db` together.

## Finish

Run `make check` (CI also runs `make migrate-lint`) and fix until green.
