import { Toast as BaseToast } from '@base-ui/react/toast'
import type { ReactNode } from 'react'

function ToastList() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map((toast) => (
    <BaseToast.Root
      key={toast.id}
      toast={toast}
      className="rounded-md bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
    >
      <BaseToast.Content>
        <BaseToast.Title className="font-medium" />
        <BaseToast.Description className="text-slate-300" />
        <BaseToast.Close
          aria-label="Dismiss"
          className="absolute top-2 right-2 text-slate-400"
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
