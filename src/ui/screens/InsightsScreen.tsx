import { useMemo } from 'react'
import { MONTHS } from '@/config/constants'
import { yearStats, yearsWithReads } from '@/domain'
import { formatDate } from '@/lib/format'
import { openBook, openWrapped } from '@/state/actions'
import { useLibraryView } from '@/state/selectors'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '@/state/store'
import { BookCard } from '../components/BookCard'
import { Button } from '../components/Button'
import { Chips } from '../components/Chips'
import { Header } from '../components/Header'

export function InsightsScreen() {
  const { lib } = useLibraryView()
  const { year, covers } = useStore(useShallow((s) => ({ year: s.insightsYear, covers: s.covers })))
  const stats = useMemo(() => yearStats(lib, year), [lib, year])
  const years = yearsWithReads(lib)
  const peak = Math.max(1, ...stats.months)

  return (
    <>
      <Header title="Insights" />
      <Chips options={years.map(String)} value={String(year)} onChange={(y) => useStore.setState({ insightsYear: Number(y) })} />
      <Button full className="!py-4 text-base" onClick={() => openWrapped(year)}>Play your {year} Wrapped</Button>

      <dl className="mt-7 grid grid-cols-3 divide-x divide-line text-center">
        {[['Finished', stats.finished.length], ['Rereads', stats.rereads], ['Quotes saved', stats.quoteCount]].map(([label, n]) => (
          <div key={label} className="px-2">
            <dd className="font-display text-4xl font-bold text-accent-text">{n}</dd>
            <dt className="text-xs text-ink-muted">{label}</dt>
          </div>
        ))}
      </dl>

      <h2 className="mb-3 mt-9 font-display text-xl font-bold">Books by month</h2>
      <div className="flex h-32 items-end gap-1.5" role="img" aria-label="Books finished per month">
        {stats.months.map((v, i) => (
          <div key={MONTHS[i]} className="flex-1 origin-bottom animate-grow rounded-t-md bg-accent" style={{ height: `${Math.max(3, (v / peak) * 100)}%`, animationDelay: `${i * 45}ms` }} title={`${MONTHS[i]}: ${v}`} />
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5 text-[11px] text-ink-muted">{MONTHS.map((m) => <span key={m} className="flex-1 text-center">{m[0]}</span>)}</div>

      <h2 className="mb-3 mt-9 font-display text-xl font-bold">Read in {year}</h2>
      <div className="space-y-3">
        {[...stats.entries].sort((a, b) => a.read.finishedAt - b.read.finishedAt).map(({ book, read }) => (
          <BookCard key={read.id} book={book} cover={covers[book.id]} onClick={() => openBook(book.id)}>
            <p className="mt-1 text-sm text-ink-muted">{read.kind === 'reread' ? 'Reread' : 'Finished'} {formatDate(read.finishedAt)}</p>
          </BookCard>
        ))}
        {!stats.entries.length && <p className="text-ink-muted">No finished books logged for {year} yet.</p>}
      </div>
      <p className="mt-6 text-xs text-ink-muted">Reading time arrives in version 2. Wrapped counts finished books and rereads you confirmed.</p>
    </>
  )
}
