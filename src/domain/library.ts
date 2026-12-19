import type { Book, Changes, Library, Read } from './types'

export const emptyLibrary = (): Library => ({
  books: [], reads: [], quotes: [], bookmarks: [], words: [], snapshots: [],
})
export const noChanges = (): Changes => ({
  books: [], reads: [], removedReadIds: [], quotes: [], bookmarks: [], words: [], snapshots: [],
})

function upsert<T>(list: T[], incoming: T[], key: (t: T) => string | number): T[] {
  if (!incoming.length) return list
  const map = new Map(list.map((x) => [key(x), x]))
  incoming.forEach((x) => map.set(key(x), x))
  return [...map.values()]
}

/** Pure reducer: the same function updates the in-memory library and mirrors what is persisted. */
export function applyChanges(lib: Library, c: Changes): Library {
  const removed = new Set(c.removedReadIds)
  return {
    books: upsert(lib.books, c.books, (b) => b.id),
    reads: upsert(lib.reads, c.reads, (r) => r.id).filter((r) => !removed.has(r.id)),
    quotes: upsert(lib.quotes, c.quotes, (n) => n.id),
    bookmarks: upsert(lib.bookmarks, c.bookmarks, (n) => n.id),
    words: upsert(lib.words, c.words, (w) => w.id),
    snapshots: upsert(lib.snapshots, c.snapshots, (s) => s.backupDate),
  }
}

export const booksById = (lib: Library): Map<string, Book> => new Map(lib.books.map((b) => [b.id, b]))
export function readsByBook(lib: Library): Map<string, Read[]> {
  const m = new Map<string, Read[]>()
  for (const r of lib.reads) m.set(r.bookId, [...(m.get(r.bookId) ?? []), r])
  m.forEach((list) => list.sort((a, b) => a.finishedAt - b.finishedAt))
  return m
}
