import { newId } from '@/lib/id'
import { noChanges } from './library'
import type { Book, Changes, Library, Read, ReadKind, ReadSource } from './types'

export const makeRead = (bookId: string, finishedAt: number, kind: ReadKind, source: ReadSource, now: number): Read => ({
  id: newId(), bookId, finishedAt, kind, source, createdAt: now, updatedAt: now,
})

const find = (lib: Library, id: string): Book | undefined => lib.books.find((b) => b.id === id)

/** Log a finished read (or a reread, when the book already has reads). */
export function logRead(lib: Library, bookId: string, finishedAt: number, now: number): Changes {
  const book = find(lib, bookId)
  if (!book) return noChanges()
  const hasReads = lib.reads.some((r) => r.bookId === bookId)
  return {
    ...noChanges(),
    reads: [makeRead(bookId, finishedAt, hasReads ? 'reread' : 'first', 'manual', now)],
    books: [{ ...book, statusOverride: undefined, updatedAt: now }],
  }
}
export const removeRead = (readId: string): Changes => ({ ...noChanges(), removedReadIds: [readId] })

function editBook(lib: Library, id: string, patch: Partial<Book>, now: number): Changes {
  const book = find(lib, id)
  return book ? { ...noChanges(), books: [{ ...book, ...patch, updatedAt: now }] } : noChanges()
}
export const setStatusOverride = (lib: Library, id: string, s: Book['statusOverride'], now: number) =>
  editBook(lib, id, { statusOverride: s }, now)
export const hideBook = (lib: Library, id: string, now: number) => editBook(lib, id, { hidden: true }, now)
export const dismissReview = (lib: Library, id: string, now: number) => {
  const b = find(lib, id)
  return editBook(lib, id, { dismissedAt: b?.lastOpenedAt }, now)
}
export const editDetails = (lib: Library, id: string, title: string, author: string, now: number) =>
  editBook(lib, id, { title, author, titleEdited: true, authorEdited: true }, now)
