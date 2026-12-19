import { TRACKED_FORMATS } from '@/config/constants'
import { applyChanges, noChanges } from './library'
import { reviewInbox } from './inbox'
import { cleanName } from './names'
import { makeRead } from './reads'
import type { Book, Changes, Format, ImportSummary, Library, ParsedBackup } from './types'

const isTracked = (f: string): f is Format => (TRACKED_FORMATS as readonly string[]).includes(f)

/**
 * Merge a parsed ReadEra backup into the library.
 * - ReadEra-owned fields (progress, dates, notes) are refreshed.
 * - Reader-owned fields (reads, edits, status, hidden) are never touched.
 * - Notes use ReadEra ids, so importing the same backup twice adds nothing.
 * - Nothing is ever deleted.
 */
export function mergeBackup(lib: Library, parsed: ParsedBackup, now: number): { changes: Changes; summary: ImportSummary } {
  const previous = new Map(lib.books.map((b) => [b.id, b]))
  const knownQuotes = new Set(lib.quotes.map((q) => q.id))
  const knownWords = new Set(lib.words.map((w) => w.id))
  const excluded = new Set<string>()
  const changes = noChanges()
  const summary: ImportSummary = { newBooks: 0, updatedBooks: 0, progressed: 0, newQuotes: 0, newWords: 0, needsReview: 0, duplicate: false }

  for (const doc of parsed.docs) {
    const format = doc.format
    if (!isTracked(format)) { excluded.add(doc.id); continue }
    const prev = previous.get(doc.id)
    const active = doc.lastOpenedAt > 0 || doc.haveReadAt > 0 || doc.toReadAt > 0 || doc.quotes.length > 0 || doc.bookmarks.length > 0
    if (!active && !prev) continue

    const fromFile = cleanName(doc.fileName)
    const book: Book = {
      id: doc.id, format, fileName: doc.fileName,
      title: prev?.titleEdited ? prev.title : cleanName(doc.title).title || fromFile.title,
      author: prev?.authorEdited ? prev.author : cleanName(doc.author).title || fromFile.author,
      ratio: doc.ratio, page: doc.page, pages: doc.pages,
      lastOpenedAt: doc.lastOpenedAt || prev?.lastOpenedAt || 0,
      haveReadAt: doc.haveReadAt || prev?.haveReadAt || 0,
      toReadAt: doc.toReadAt,
      statusOverride: prev?.statusOverride, hidden: prev?.hidden,
      titleEdited: prev?.titleEdited, authorEdited: prev?.authorEdited,
      dismissedAt: prev?.dismissedAt, autoReadLogged: prev?.autoReadLogged,
      createdAt: prev?.createdAt ?? now, updatedAt: now,
    }
    if (prev) { summary.updatedBooks++; if (doc.ratio > prev.ratio + 0.005) summary.progressed++ } else summary.newBooks++
    if (book.haveReadAt && !book.autoReadLogged) {
      book.autoReadLogged = true
      changes.reads.push(makeRead(book.id, book.haveReadAt, 'first', 'readera', now))
    }
    changes.books.push(book)
    doc.quotes.forEach((q) => { if (!knownQuotes.has(q.id)) summary.newQuotes++; changes.quotes.push(q) })
    changes.bookmarks.push(...doc.bookmarks)
  }
  for (const w of parsed.words) {
    if (excluded.has(w.bookId)) continue
    if (!knownWords.has(w.id)) summary.newWords++
    changes.words.push(w)
  }
  summary.duplicate = lib.snapshots.some((s) => s.backupDate === parsed.backupDate)
  if (!summary.duplicate) {
    changes.snapshots.push({ backupDate: parsed.backupDate, importedAt: now, device: parsed.device, booksTracked: lib.books.length + summary.newBooks })
  }
  summary.needsReview = reviewInbox(applyChanges(lib, changes)).length
  return { changes, summary }
}
