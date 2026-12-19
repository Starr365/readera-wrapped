import type { CoverRecord, Library } from '@/domain'
import { emptyLibrary } from '@/domain'

const FORMAT = 'reading-tracker-export'

export const exportLibrary = (lib: Library, covers: CoverRecord[]): string =>
  JSON.stringify({ format: FORMAT, version: 1, exportedAt: Date.now(), library: lib, covers })

/** Reads our own export, and the older single-file prototype export. */
export function parseExport(text: string): { library: Library; covers: CoverRecord[] } {
  const data = JSON.parse(text) as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  if (data.format === FORMAT) return { library: { ...emptyLibrary(), ...data.library }, covers: data.covers ?? [] }
  if (data.books && !Array.isArray(data.books)) return { library: fromPrototype(data), covers: [] }
  throw new Error('This is not a Reading Tracker export.')
}

function fromPrototype(old: Record<string, any>): Library { // eslint-disable-line @typescript-eslint/no-explicit-any
  const lib = emptyLibrary()
  const now = Date.now()
  for (const b of Object.values<any>(old.books)) { // eslint-disable-line @typescript-eslint/no-explicit-any
    lib.books.push({
      id: b.id, title: b.title ?? '', author: b.author ?? '', format: b.fmt === 'EPUB' ? 'EPUB' : 'PDF', fileName: '',
      ratio: b.ratio ?? 0, page: b.page ?? 0, pages: b.pages ?? 0, lastOpenedAt: b.last ?? 0, haveReadAt: b.haveRead ?? 0,
      toReadAt: b.toRead ?? 0, hidden: b.hidden, titleEdited: b.tEdit, authorEdited: b.aEdit,
      autoReadLogged: Boolean(b.autoRead), createdAt: now, updatedAt: now,
    })
    ;(b.reads ?? []).forEach((r: any, i: number) => // eslint-disable-line @typescript-eslint/no-explicit-any
      lib.reads.push({ id: `${b.id}-${i}`, bookId: b.id, finishedAt: r.d, kind: r.re ? 'reread' : 'first', source: r.auto ? 'readera' : 'manual', createdAt: now, updatedAt: now }))
  }
  const notes = (m: Record<string, any> = {}) => Object.values(m).map((q: any) => ({ id: q.id, bookId: q.book, text: q.text ?? '', page: q.page ?? 0, savedAt: q.t ?? 0 })) // eslint-disable-line @typescript-eslint/no-explicit-any
  lib.quotes = notes(old.quotes)
  lib.bookmarks = notes(old.marks)
  lib.words = Object.values<any>(old.words ?? {}).map((w) => ({ id: w.id, word: w.word, context: w.ctx ?? '', bookId: w.book ?? '', savedAt: w.t ?? 0 })) // eslint-disable-line @typescript-eslint/no-explicit-any
  return lib
}
