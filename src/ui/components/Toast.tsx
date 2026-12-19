import { useStore } from '@/state/store'

export function Toast() {
  const toast = useStore((s) => s.toast)
  if (!toast) return null
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-50 mx-auto max-w-[448px] animate-toast rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-canvas shadow-card">
      {toast}
    </div>
  )
}
