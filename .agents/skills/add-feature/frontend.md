# Frontend steps for a new feature

Work in `frontend/`. Run `make generate` at the repo root FIRST so `src/api/gen` has your
operations. Template: `src/features/users`, `src/routes/users`.

## 1. Feature `src/features/orders`
- `order-list.tsx`: `useQuery(listOrdersOptions({ query: { after } }))`; render
  `LoadingState`, `ErrorState` (with retry), `EmptyState`, then the table and pagination links.
- `order-detail.tsx`: `useQuery(getOrderOptions({ path: { id } }))`; 404 via
  `problemStatus(error) === 404` -> "not found" state. Deletes use `Dialog` + `deleteOrderMutation()`.
- `order-form.tsx`: see [add-form](../../../frontend/.claude/skills/add-form/SKILL.md).
- `schemas.ts`: UI-only `.extend/.refine` of generated schemas; usually empty.
- Components needing a new primitive: add a wrapper in `src/components/ui`, never import
  `@base-ui/react` elsewhere.

## 2. Routes `src/routes/orders/*` (see add-route skill)
- `index.tsx` (`validateSearch`, loader, `<OrderList/>`), `$orderId.tsx`, `new.tsx`.
- Loader: `context.queryClient.ensureQueryData(<generated>Options(...)).catch(() => undefined)`.
- `pnpm gen` regenerates `routeTree.gen.ts`; commit it.

## 3. Tests
- Vitest: form (client validation + server error mapping), list states.
  Use `renderWithProviders` and `apiClient.setConfig({ fetch: mock })`.
- Playwright (`tests/e2e`): create via UI, see it in the list.

## 4. Verify
`pnpm check` (gen -> generated-diff -> typecheck -> lint -> test), then root `make check`.
