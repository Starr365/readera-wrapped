import { LIST_PAGE_SIZE } from '@/config/constants'
import { lastFinishedAt, type Status } from '@/domain'
import { formatDate, percent } from '@/lib/format'
import { openBook } from '@/state/actions'
import { useLibraryView } from '@/state/selectors'
import { useShallow } from 'zustand/react/shallow'
import { useStore, type StatusFilter } from '@/state/store'
import { BookCard } from '../components/BookCard'
import { Chips } from '../components/Chips'
import { Header } from '../components/Header'
import { ProgressBar } from '../components/ProgressBar'
import { StatusPill } from '../components/StatusPill'

const FILTERS: readonly StatusFilter[] = ['Reading', 'Finished', 'Want to read', 'Dropped', 'Just opened', 'All']

export function LibraryScreen() {
  const { visible, readsOf, statusOf } = useLibraryView()
  const { filter, query, covers } = useStore(useShallow((s) => ({ filter: s.filter, query: s.query, covers: s.covers })))
  const q = query.trim().toLowerCase()
  const list = visible
    .filter((b) => filter === 'All' || statusOf(b) === (filter as Status))
    .filter((b) => !q || `${b.title} ${b.author}`.toLowerCase().includes(q))
    .sort((a, b) => (filter === 'Finished' ? lastFinishedAt(readsOf(b)) - lastFinishedAt(readsOf(a)) : b.lastOpenedAt - a.lastOpenedAt))

  return (
    <>
      <Header title="Library" subtitle="PDFs and EPUBs. Books stay here even if the file leaves your phone." />
      <input type="search" value={query} placeholder="Search title or author" aria-label="Search library"
        onChange={(e) => useStore.setState({ query: e.target.value })}
        className="mb-4 w-full rounded-xl bg-surface-2 px-4 py-3 text-ink placeholder:text-ink-muted" />
      <Chips options={FILTERS} value={filter} onChange={(f) => useStore.setState({ filter: f })} />
      <div className="space-y-3">
        {list.slice(0, LIST_PAGE_SIZE).map((b) => {
          const reads = readsOf(b)
          const status = statusOf(b)
          return (
            <BookCard key={b.id} book={b} cover={covers[b.id]} onClick={() => openBook(b.id)}>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <StatusPill status={status} extra={reads.length > 1 ? `${reads.length} times` : undefined} />
                <span className="text-xs text-ink-muted">{percent(b.ratio)}%{reads.length ? `, finished ${formatDate(lastFinishedAt(reads))}` : ''}</span>
              </div>
              <ProgressBar ratio={b.ratio} />
            </BookCard>
          )
        })}
        {!list.length && <p className="py-8 text-center text-ink-muted">Nothing here yet.</p>}
        {list.length > LIST_PAGE_SIZE && <p className="text-center text-sm text-ink-muted">Showing {LIST_PAGE_SIZE} of {list.length}. Search to narrow it down.</p>}
      </div>
    </>
  )
}
