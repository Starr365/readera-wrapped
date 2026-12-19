import { useMemo } from 'react'
import { yearStats, type Book } from '@/domain'
import { formatDate, percent, plural } from '@/lib/format'
import { confirmFinished, dismiss, goTo, importFile, logReadOn, openBook } from '@/state/actions'
import { useLibraryView } from '@/state/selectors'
import { useStore } from '@/state/store'
import { Button } from '../components/Button'
import { Cover } from '../components/Cover'
import { FilePicker } from '../components/FilePicker'
import { Header } from '../components/Header'
import { ProgressRing } from '../components/ProgressRing'

export function HomeScreen() {
  const { lib, visible, statusOf, review } = useLibraryView()
  const covers = useStore((s) => s.covers)
  const showAll = useStore((s) => s.showAllReview)
  const year = new Date().getFullYear()
  const stats = useMemo(() => yearStats(lib, year), [lib, year])
  const reading = visible.filter((b) => statusOf(b) === 'Reading').sort((a, b) => b.lastOpenedAt - a.lastOpenedAt)
  const lastImport = [...lib.snapshots].sort((a, b) => b.importedAt - a.importedAt)[0]

  if (!visible.length) return <Welcome />

  const current = reading[0]
  const others = reading.slice(1, 9)
  return (
    <>
      <Header title="Your reading" subtitle={lastImport ? `Last import ${formatDate(lastImport.importedAt)}` : undefined}
        action={<FilePicker variant="quiet" accept=".bak,.zip,application/zip,application/octet-stream" onFiles={(f) => importFile(f[0])}>Import</FilePicker>} />

      {current ? (
        <button onClick={() => openBook(current.id)} className="relative block w-full overflow-hidden rounded-[28px] bg-linear-to-br from-hero-a to-hero-b p-5 text-left text-hero-ink shadow-card">
          <span aria-hidden className="absolute -right-16 -top-20 h-56 w-56 animate-drift rounded-full bg-hero-ink/10 blur-2xl" />
          <p className="relative text-sm font-semibold opacity-80">Continue reading</p>
          <div className="relative mt-4 flex items-center gap-5">
            <ProgressRing ratio={current.ratio}>
              <span className="font-display text-4xl font-bold">{percent(current.ratio)}<span className="text-xl">%</span></span>
            </ProgressRing>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold leading-tight">{current.title}</p>
              <p className="mt-1 truncate text-sm opacity-80">{current.author || 'Unknown author'}</p>
              <p className="mt-3 text-xs opacity-70">Last opened {formatDate(current.lastOpenedAt)}</p>
            </div>
          </div>
        </button>
      ) : (
        <div className="rounded-[28px] bg-linear-to-br from-hero-a to-hero-b p-5 text-hero-ink">
          <p className="font-display text-2xl font-bold">Nothing in progress</p>
          <p className="mt-1 text-sm opacity-80">Open a book in ReadEra, then import a fresh backup.</p>
        </div>
      )}

      <button onClick={() => goTo('insights')} className="mt-4 block w-full text-left text-[15px] leading-relaxed text-ink">
        <span className="font-display text-xl font-bold">{stats.finished.length} {plural(stats.finished.length, 'book')} finished in {year}</span>
        {stats.rereads > 0 && <span className="text-ink-muted">, and {stats.rereads} {plural(stats.rereads, 'reread')}</span>}
        <span className="block text-sm text-accent-text">See your year</span>
      </button>

      {review.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">Did you finish these?</h2>
          <p className="mb-3 mt-1 text-sm text-ink-muted">Opening a book isn’t counted as reading it. Confirm the ones you really finished.</p>
          <div className="space-y-3">
            {(showAll ? review : review.slice(0, 3)).map(({ book, kind }) => (
              <ReviewCard key={book.id} book={book} kind={kind} cover={covers[book.id]} />
            ))}
          </div>
          {!showAll && review.length > 3 && (
            <Button variant="quiet" full className="mt-3" onClick={() => useStore.setState({ showAllReview: true })}>Show all {review.length}</Button>
          )}
        </section>
      )}

      {others.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">Also reading</h2>
          <div className="-mx-5 mt-3 flex snap-x gap-4 overflow-x-auto px-5 pb-2">
            {others.map((b) => (
              <button key={b.id} onClick={() => openBook(b.id)} className="w-[88px] shrink-0 snap-start text-left">
                <Cover book={b} cover={covers[b.id]} size="lg" />
                <p className="mt-2 line-clamp-2 text-xs font-semibold leading-snug">{b.title}</p>
                <p className="text-xs text-ink-muted">{percent(b.ratio)}%</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  )
}

function ReviewCard({ book, kind, cover }: { book: Book; kind: 'finished' | 'reread'; cover?: import('@/domain').CoverRecord }) {
  const finished = kind === 'finished'
  return (
    <div className="rounded-2xl bg-surface p-3 shadow-card">
      <div className="flex gap-3">
        <Cover book={book} cover={cover} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold">{book.title}</p>
          <p className="text-sm text-ink-muted">
            {finished ? `Reached ${percent(book.ratio)}%, last opened ${formatDate(book.lastOpenedAt)}` : `Back at ${percent(book.ratio)}% after you finished it. Reading it again?`}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button small className="flex-1" onClick={() => (finished ? confirmFinished(book.id) : logReadOn(book.id, book.lastOpenedAt))}>
          {finished ? 'Yes, finished' : 'Log a reread'}
        </Button>
        <Button small variant="quiet" className="flex-1" onClick={() => dismiss(book.id)}>{finished ? 'Not finished' : 'No'}</Button>
      </div>
    </div>
  )
}

function Welcome() {
  return (
    <div className="flex min-h-[70dvh] flex-col justify-center">
      <ProgressRing ratio={0.62} size={112}>
        <span className="font-display text-3xl font-bold">R</span>
      </ProgressRing>
      <h1 className="mt-6 font-display text-4xl font-bold leading-tight">Your reading life, kept.</h1>
      <p className="mt-3 text-ink-muted">Import a ReadEra backup and your year takes shape. Every import adds to your history. Nothing is overwritten.</p>
      <div className="mt-6">
        <FilePicker full accept=".bak,.zip,application/zip,application/octet-stream" onFiles={(f) => importFile(f[0])}>Choose a ReadEra backup</FilePicker>
      </div>
      <p className="mt-5 text-sm text-ink-muted">In ReadEra: Settings, then Backup &amp; Restore, then Create a backup. Share it to this app, or save it and choose it here.</p>
    </div>
  )
}
