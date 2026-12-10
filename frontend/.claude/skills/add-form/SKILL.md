---
name: add-form
description: Use when building or changing a form in the React frontend with TanStack Form: create/edit forms that validate with the generated Zod schema, submit via a generated mutation, and show server (422/409) errors on fields. For pages/routes use add-route.
---

# Add a form

Template: `src/features/users/user-form.tsx` and its test. Work in `frontend/`.
Run `make generate` first so the generated schema and mutation exist.

## Critical steps

1. **Validator = generated Zod schema** (`zCreateXBody` from `#/api/gen/zod.gen`):
   `validators: { onChange: schema, onSubmit: schema }`. Do NOT copy server rules (lengths,
   email format, enums) into the UI. UI-only extras go in `features/<x>/schemas.ts` via
   `.extend()/.refine()` (see the commented example there).
2. **Typed defaults:** `const defaultValues: CreateXBody = {...}` (type from `#/api/gen`).
3. **Mutation = generated:** `useMutation({ ...createXMutation(), onSuccess: () =>
queryClient.invalidateQueries({ queryKey: listXQueryKey() }) })`. Call
   `await mutation.mutateAsync({ body: value })` inside `onSubmit`.
4. **Server errors:** `catch (error) { const { form, fields } = toFormErrors(error);
formApi.setErrorMap({ onSubmit: { form, fields } }) }` (`#/api/errors`). 422 `body.email`
   lands on field `email`; 409 and others become a form-level `ErrorState`.
5. **Fields:** `<form.Field name="email">` + `Field` (label, error) + `Input`/`Select` from
   `#/components/ui`. Error text: `firstErrorMessage(field.state.meta.errors)`. Form tag has
   `noValidate` so Zod, not the browser, reports errors.
6. **Navigation** is the caller's job: take an `onCreated(entity)` prop; the route navigates.
7. **Disable submit** while `isSubmitting`; show a toast on success (`useToast`).

## Tests (required)

`user-form.test.tsx` pattern: (a) invalid input shows errors and makes no request,
(b) valid input calls the API with the right body and `onCreated`, (c) a 422 problem+json
response appears on the right field, (d) a 409 shows a form-level message. Mock with
`apiClient.setConfig({ baseUrl, fetch })`.

## Finish

Run `pnpm check` (or `make check`) and fix until green.
