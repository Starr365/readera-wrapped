import type { ReactNode } from 'react'

interface HeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
}

/** Screen header: one title, an optional line of context, an optional action on the right. */
export function Header({ title, subtitle, action }: HeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 pb-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="min-w-0">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm leading-snug text-ink-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 pt-1">{action}</div>}
    </header>
  )
}
