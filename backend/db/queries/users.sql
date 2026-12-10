-- name: CreateUser :one
INSERT INTO users (email, name, role)
VALUES (@email, @name, @role)
RETURNING *;

-- name: GetUser :one
SELECT * FROM users WHERE id = @id;

-- name: ListUsers :many
SELECT * FROM users
WHERE id > @after_id
ORDER BY id
LIMIT @page_size;

-- name: UpdateUser :one
UPDATE users SET
  email      = COALESCE(sqlc.narg('email')::text, email),
  name       = COALESCE(sqlc.narg('name')::text, name),
  role       = COALESCE(sqlc.narg('role')::user_role, role),
  updated_at = now()
WHERE id = @id
RETURNING *;

-- name: DeleteUser :execrows
DELETE FROM users WHERE id = @id;
