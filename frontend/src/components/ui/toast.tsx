import { Toast as BaseToast } from '@base-ui/react/toast'
import type { ReactNode } from 'react'

function ToastList() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map((toast) => (
    <BaseToast.Root
      key={toast.id}
      toast={toast}
      className="relative rounded-lg border border-rd-border bg-rd-card px-4 py-3 pr-8 text-sm text-rd-text shadow-lg"
    >
      <BaseToast.Content>
        <BaseToast.Title className="font-medium" />
        <BaseToast.Description className="text-rd-muted" />
        <BaseToast.Close
          aria-label="Dismiss"
          className="absolute top-2 right-2 text-rd-muted"
        >
          ×
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ))
}

/** Mount once near the app root. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="fixed right-4 bottom-4 z-50 flex w-80 flex-col gap-2">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  )
}

/** `const toast = useToast(); toast.add({ title: 'Saved' })` */
export function useToast() {
  return BaseToast.useToastManager()
}
