package users

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/danielgtaylor/huma/v2"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/platform/httpx"
)

// User is the API representation of a user. Validation tags here flow into
// openapi.yaml and from there into the frontend's generated Zod schemas.
type User struct {
	ID        int64       `json:"id" minimum:"1"`
	Email     string      `json:"email" format:"email"`
	Name      string      `json:"name"`
	Role      db.UserRole `json:"role" enum:"admin,member"`
	CreatedAt time.Time   `json:"createdAt"`
	UpdatedAt time.Time   `json:"updatedAt"`
}

// UserList is one page of users.
type UserList struct {
	Items      []User `json:"items" nullable:"false"`
	NextCursor *int64 `json:"nextCursor,omitempty" doc:"Pass as 'after' to fetch the next page. Absent on the last page."`
}

// CreateUserBody is the request body for create-user.
type CreateUserBody struct {
	Email string      `json:"email" format:"email" maxLength:"254"`
	Name  string      `json:"name" minLength:"1" maxLength:"100"`
	Role  db.UserRole `json:"role" enum:"admin,member"`
}

// UpdateUserBody is the request body for update-user. Omitted fields are unchanged.
type UpdateUserBody struct {
	Email *string      `json:"email,omitempty" format:"email" maxLength:"254"`
	Name  *string      `json:"name,omitempty" minLength:"1" maxLength:"100"`
	Role  *db.UserRole `json:"role,omitempty" enum:"admin,member"`
}

type listUsersInput struct {
	After int64 `query:"after" minimum:"0" default:"0" doc:"Keyset cursor: return users with id greater than this."`
	Limit int32 `query:"limit" minimum:"1" maximum:"100" default:"20"`
}

type listUsersOutput struct{ Body UserList }

type getUserInput struct {
	ID int64 `path:"id" minimum:"1"`
}

type userOutput struct{ Body User }

type createUserInput struct{ Body CreateUserBody }

type updateUserInput struct {
	ID   int64 `path:"id" minimum:"1"`
	Body UpdateUserBody
}

type deleteUserOutput struct{}

type handler struct {
	svc *Service
	log *slog.Logger
}

// Register adds the users operations to api. OperationIDs are part of the public
// contract (they become generated frontend function names): never rename casually.
// Register only stores svc, so a nil svc is valid when the routes are registered
// just to render the OpenAPI spec (see app.DumpOpenAPI). Such handlers must not be served.
func Register(api huma.API, svc *Service, log *slog.Logger) {
	h := &handler{svc: svc, log: log}
	huma.Register(api, huma.Operation{
		OperationID: "list-users",
		Method:      http.MethodGet,
		Path:        "/users",
		Summary:     "List users",
		Tags:        []string{"users"},
		Errors:      []int{http.StatusInternalServerError},
	}, h.list)
	huma.Register(api, huma.Operation{
		OperationID: "get-user",
		Method:      http.MethodGet,
		Path:        "/users/{id}",
		Summary:     "Get a user",
		Tags:        []string{"users"},
		Errors:      []int{http.StatusNotFound},
	}, h.get)
	huma.Register(api, huma.Operation{
		OperationID:   "create-user",
		Method:        http.MethodPost,
		Path:          "/users",
		Summary:       "Create a user",
		Tags:          []string{"users"},
		DefaultStatus: http.StatusCreated,
		Errors:        []int{http.StatusConflict},
	}, h.create)
	huma.Register(api, huma.Operation{
		OperationID: "update-user",
		Method:      http.MethodPatch,
		Path:        "/users/{id}",
		Summary:     "Update a user",
		Tags:        []string{"users"},
		Errors:      []int{http.StatusNotFound, http.StatusConflict},
	}, h.update)
	huma.Register(api, huma.Operation{
		OperationID:   "delete-user",
		Method:        http.MethodDelete,
		Path:          "/users/{id}",
		Summary:       "Delete a user",
		Tags:          []string{"users"},
		DefaultStatus: http.StatusNoContent,
		Errors:        []int{http.StatusNotFound},
	}, h.delete)
}

func (h *handler) list(ctx context.Context, in *listUsersInput) (*listUsersOutput, error) {
	page, err := h.svc.ListUsers(ctx, in.After, in.Limit)
	if err != nil {
		return nil, httpx.ToHuma(ctx, h.log, err)
	}
	items := make([]User, 0, len(page.Items))
	for _, u := range page.Items {
		items = append(items, toUser(u))
	}
	return &listUsersOutput{Body: UserList{Items: items, NextCursor: page.NextCursor}}, nil
}

func (h *handler) get(ctx context.Context, in *getUserInput) (*userOutput, error) {
	u, err := h.svc.GetUser(ctx, in.ID)
	if err != nil {
		return nil, httpx.ToHuma(ctx, h.log, err)
	}
	return &userOutput{Body: toUser(u)}, nil
}

func (h *handler) create(ctx context.Context, in *createUserInput) (*userOutput, error) {
	u, err := h.svc.CreateUser(ctx, CreateInput{Email: in.Body.Email, Name: in.Body.Name, Role: in.Body.Role})
	if err != nil {
		return nil, httpx.ToHuma(ctx, h.log, err)
	}
	return &userOutput{Body: toUser(u)}, nil
}

func (h *handler) update(ctx context.Context, in *updateUserInput) (*userOutput, error) {
	u, err := h.svc.UpdateUser(ctx, in.ID, UpdateInput{Email: in.Body.Email, Name: in.Body.Name, Role: in.Body.Role})
	if err != nil {
		return nil, httpx.ToHuma(ctx, h.log, err)
	}
	return &userOutput{Body: toUser(u)}, nil
}

func (h *handler) delete(ctx context.Context, in *getUserInput) (*deleteUserOutput, error) {
	if err := h.svc.DeleteUser(ctx, in.ID); err != nil {
		return nil, httpx.ToHuma(ctx, h.log, err)
	}
	return &deleteUserOutput{}, nil
}

func toUser(u db.User) User {
	return User{ID: u.ID, Email: u.Email, Name: u.Name, Role: u.Role, CreatedAt: u.CreatedAt.UTC(), UpdatedAt: u.UpdatedAt.UTC()}
}
