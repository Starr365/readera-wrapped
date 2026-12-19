import { useState } from 'react'
import { fromIsoDate, formatDate, percent, toIsoDate } from '@/lib/format'
import { closeSheet, deleteRead, hide, logReadOn, saveDetails, setStatus } from '@/state/actions'
import { useLibraryView } from '@/state/selectors'
import { useStore } from '@/state/store'
import type { StatusOverride } from '@/domain'
import { Button } from '../components/Button'
import { Chips } from '../components/Chips'
import { Cover } from '../components/Cover'
import { Sheet } from '../components/Sheet'

const AUTO = 'Automatic'
const OVERRIDES = [AUTO, 'Reading', 'Want to read', 'Dropped'] as const

export function SheetHost() {
  const sheet = useStore((s) => s.sheet)
  if (!sheet) return null
  return (
    <Sheet onClose={closeSheet}>
      {sheet.kind === 'book' && <BookDetails bookId={sheet.bookId} />}
      {sheet.kind === 'import' && <ImportSummaryView summary={sheet.summary} />}
      {sheet.kind === 'export' && (
        <>
          <h2 className="font-display text-2xl font-bold">Export</h2>
          <p className="text-sm text-ink-muted">If no download started, copy this text and keep it somewhere safe.</p>
          <textarea readOnly rows={6} value={sheet.json} onClick={(e) => e.currentTarget.select()} className="w-full rounded-xl bg-surface-2 p-3 text-xs text-ink" />
          <Button full onClick={closeSheet}>Done</Button>
        </>
      )}
      {sheet.kind === 'scan' && (
        <>
          <h2 className="font-display text-2xl font-bold">Cover scan finished</h2>
          <p className="whitespace-pre-line text-sm text-ink-muted">{sheet.text}</p>
          <Button full onClick={closeSheet}>Done</Button>
        </>
      )}
    </Sheet>
  )
}

function ImportSummaryView({ summary: s }: { summary: import('@/domain').ImportSummary }) {
  const rows: [string, number][] = [['New books', s.newBooks], ['Books updated', s.updatedBooks], ['Books with new progress', s.progressed], ['New quotes', s.newQuotes], ['New words', s.newWords]]
  return (
    <>
      <h2 className="font-display text-2xl font-bold">{s.duplicate ? 'Already imported' : 'Import complete'}</h2>
      <p className="text-sm text-ink-muted">{s.duplicate ? 'This backup was imported before, so nothing was duplicated.' : 'Your earlier history is untouched. This backup was merged in.'}</p>
      <dl className="divide-y divide-line rounded-2xl bg-surface px-4 shadow-card">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between py-3"><dt>{k}</dt><dd className="font-bold">{v}</dd></div>)}
      </dl>
      {s.needsReview > 0 && <p>{s.needsReview} {s.needsReview === 1 ? 'book is' : 'books are'} waiting for your review on Home.</p>}
      <Button full onClick={closeSheet}>Done</Button>
    </>
  )
}

function BookDetails({ bookId }: { bookId: string }) {
  const { lib, readsOf, statusOf } = useLibraryView()
  const cover = useStore((s) => s.covers[bookId])
  const book = lib.books.find((b) => b.id === bookId)
  const [date, setDate] = useState(() => toIsoDate(book?.haveReadAt || book?.lastOpenedAt || Date.now()))
  const [title, setTitle] = useState(book?.title ?? '')
  const [author, setAuthor] = useState(book?.author ?? '')
  if (!book) return null
  const reads = readsOf(book)
  const quotes = lib.quotes.filter((q) => q.bookId === book.id)
  const current = book.statusOverride ?? AUTO
  const field = 'w-full rounded-xl bg-surface-2 px-3.5 py-3 text-ink'

  return (
    <>
      <div className="flex gap-4">
        <Cover book={book} cover={cover} size="lg" />
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold leading-tight">{book.title}</h2>
          <p className="text-sm text-ink-muted">{book.author || 'Unknown author'}, {book.format}</p>
          <p className="mt-2 text-sm text-ink-muted">{statusOf(book)}, {percent(book.ratio)}%{book.pages ? `, page ${book.page} of ${book.pages}` : ''}</p>
          <p className="text-sm text-ink-muted">Last opened {formatDate(book.lastOpenedAt)}</p>
        </div>
      </div>

      <Chips options={OVERRIDES} value={current as (typeof OVERRIDES)[number]} onChange={(v) => setStatus(book.id, v === AUTO ? undefined : (v as StatusOverride))} />

      {reads.length > 0 && (
        <div>
          <h3 className="mb-1 font-bold">Read history</h3>
          {reads.map((r) => (
            <div key={r.id} className="flex items-center justify-between py-1.5 text-sm">
              <span>{r.kind === 'reread' ? 'Reread' : 'Finished'} {formatDate(r.finishedAt)}{r.source === 'readera' ? ' (from ReadEra)' : ''}</span>
              <button className="rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold" onClick={() => deleteRead(r.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-semibold" htmlFor="read-date">{reads.length ? 'Date you finished this reread' : 'Date you finished'}</label>
        <div className="flex gap-3">
          <input id="read-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
          <Button className="shrink-0" onClick={() => logReadOn(book.id, fromIsoDate(date))}>{reads.length ? 'Log reread' : 'Mark finished'}</Button>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="font-bold">Details</h3>
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title" className={field} />
        <input value={author} onChange={(e) => setAuthor(e.target.value)} aria-label="Author" placeholder="Author" className={field} />
        <Button variant="quiet" full onClick={() => saveDetails(book.id, title.trim() || book.title, author.trim())}>Save details</Button>
      </div>

      {quotes.length > 0 && (
        <div>
          <h3 className="mb-1 font-bold">{quotes.length} saved {quotes.length === 1 ? 'quote' : 'quotes'}</h3>
          {quotes.slice(0, 3).map((q) => <blockquote key={q.id} className="my-2 border-l-4 border-accent pl-3 font-display text-[15px] leading-relaxed">{q.text}</blockquote>)}
        </div>
      )}
      <Button variant="danger" full onClick={() => hide(book.id)}>Hide from tracker</Button>
    </>
  )
}
