import { client } from '#/api/gen/client.gen'

/** Point the generated client at the backend. Call once at startup (see main.tsx). */
export function configureApiClient(
  baseUrl: string = import.meta.env.VITE_API_BASE_URL,
): void {
  client.setConfig({ baseUrl })
}

/** Re-exported so features never reach into generated internals. */
export { client as apiClient }
