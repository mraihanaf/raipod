---
name: add-route
description: Use when adding or changing a page/route in the React frontend (TanStack Router file route, loader, search params, route params). The route stays thin and renders one feature component. For form logic use add-form; for a whole new backend+frontend resource use add-feature.
---

# Add a route

Work in `frontend/`. Template: `src/routes/users/*` and `src/features/users/*`.
Run `make generate` (repo root) first if the API changed so `src/api/gen` is current.

## Critical steps

1. **Feature component first** in `src/features/<x>/`. All UI and logic lives there. It uses
   `useQuery(<generated>Options(...))` and renders **loading, empty and error** states
   (`#/components/states`). Never write `fetch` or query keys by hand.
2. **Route file** `src/routes/<x>/<name>.tsx` (file-based; `$param` for params):
   - `createFileRoute('/path')({ ... })`: the plugin fixes the path string on generation
   - `validateSearch`: Zod; derive from the generated query schema (`zListXQuery.pick(...)`)
   - `loaderDeps` + `loader: ({ context, deps }) =>
context.queryClient.ensureQueryData(<generated>Options(...)).catch(() => undefined)`
   - `params.parse/stringify` with Zod for numeric ids
   - `component`: render ONE feature component, passing props. No layout/data logic here.
3. **Navigation:** typed `<Link to="/users/$userId" params={{ userId }} />`; pagination via
   `search`. Navigate after mutations in the route (`useNavigate`), not inside feature UI.
4. `pnpm gen` regenerates `routeTree.gen.ts`; commit it.
5. **Tests:** Vitest for feature behavior (`renderWithProviders`, mock via
   `apiClient.setConfig({ fetch })`); add/extend a Playwright spec if it is a user journey.

## Don'ts

- No `@base-ui/react` imports (use `#/components/ui`); no imports from `api/gen` internals.
- No `any`, `!`, `@ts-ignore`.

## Finish

Run `pnpm check` (or `make check`) and fix until green.
