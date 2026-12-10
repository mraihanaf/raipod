-- SOURCE OF TRUTH for the database schema.
-- Edit this file, then run `make migrate-diff name=<change>` to produce a migration
-- and `make generate` to refresh sqlc output.

CREATE TYPE user_role AS ENUM ('admin', 'member');

CREATE TABLE users (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email      text        NOT NULL,
  name       text        NOT NULL,
  role       user_role   NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_email_key UNIQUE (email),
  CONSTRAINT users_email_lowercase CHECK (email = lower(email))
);
