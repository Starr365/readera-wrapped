import { formatDate } from '@/lib/format'
import { useLibraryView } from '@/state/selectors'
import { useShallow } from 'zustand/react/shallow'
import { useStore, type NotesKind } from '@/state/store'
import { Chips } from '../components/Chips'
import { Header } from '../components/Header'

const KINDS: readonly NotesKind[] = ['Quotes', 'Bookmarks', 'Words']

export function NotesScreen() {
  const { lib } = useLibraryView()
  const { notesKind, query } = useStore(useShallow((s) => ({ notesKind: s.notesKind, query: s.query })))
  const titles = new Map(lib.books.map((b) => [b.id, b.title]))
  const q = query.trim().toLowerCase()
  const count = (k: NotesKind) => (k === 'Quotes' ? lib.quotes : k === 'Bookmarks' ? lib.bookmarks : lib.words).length

  const items = (notesKind === 'Words'
    ? lib.words.map((w) => ({ id: w.id, head: w.word, body: w.context, bookId: w.bookId, page: 0, at: w.savedAt }))
    : (notesKind === 'Quotes' ? lib.quotes : lib.bookmarks).map((n) => ({ id: n.id, head: '', body: n.text, bookId: n.bookId, page: n.page, at: n.savedAt }))
  ).filter((i) => !q || `${i.head} ${i.body} ${titles.get(i.bookId) ?? ''}`.toLowerCase().includes(q)).sort((a, b) => b.at - a.at)

  return (
    <>
      <Header title="Notes" subtitle="Quotes, bookmarks and words from every import" />
      <input type="search" value={query} placeholder="Search" aria-label="Search notes"
        onChange={(e) => useStore.setState({ query: e.target.value })}
        className="mb-4 w-full rounded-xl bg-surface-2 px-4 py-3 text-ink placeholder:text-ink-muted" />
      <Chips options={KINDS} value={notesKind} onChange={(k) => useStore.setState({ notesKind: k })} label={(k) => `${k} (${count(k)})`} />
      <ul>
        {items.slice(0, 100).map((i) => (
          <li key={i.id} className="border-b border-line py-4">
            {i.head && <p className="font-display text-xl font-bold">{i.head}</p>}
            {i.body && <blockquote className="my-1 border-l-4 border-accent pl-3 font-display text-base leading-relaxed">{i.body}</blockquote>}
            <p className="text-xs text-ink-muted">{titles.get(i.bookId) ?? 'Book not tracked'}{i.page ? `, page ${i.page}` : ''}, {formatDate(i.at)}</p>
          </li>
        ))}
      </ul>
      {!items.length && <p className="py-8 text-center text-ink-muted">Nothing saved yet.</p>}
    </>
  )
}
