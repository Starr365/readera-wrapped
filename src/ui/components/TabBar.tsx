import { goTo } from '@/state/actions'
import { useStore, type Tab } from '@/state/store'
import { Icon, type IconName } from './icons'

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Home' }, { id: 'library', label: 'Library' }, { id: 'notes', label: 'Notes' },
  { id: 'insights', label: 'Insights' }, { id: 'sync', label: 'Sync' },
]

export function TabBar() {
  const tab = useStore((s) => s.tab)
  return (
    <nav className="flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]" aria-label="Main">
      {TABS.map((t) => {
        const on = tab === t.id
        return (
          <button
            key={t.id}
            onClick={() => goTo(t.id)}
            aria-current={on ? 'page' : undefined}
            className={`relative flex flex-1 flex-col items-center gap-0.5 pb-2 pt-2.5 text-xs font-semibold transition-colors ${on ? 'text-ink' : 'text-ink-muted'}`}
          >
            <span className={`absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent transition-opacity ${on ? 'opacity-100' : 'opacity-0'}`} />
            <Icon name={t.id as IconName} className="h-[22px] w-[22px]" />
            {t.label}
          </button>
        )
      })}
    </nav>
  )
}
