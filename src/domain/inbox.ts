import { DAY_MS, FINISHED_RATIO } from '@/config/constants'
import { lastFinishedAt } from './status'
import { readsByBook } from './library'
import type { Library, ReviewItem } from './types'

/** Books that need the reader's confirmation: probably finished, or possibly being reread. */
export function reviewInbox(lib: Library): ReviewItem[] {
  const reads = readsByBook(lib)
  const out: ReviewItem[] = []
  for (const book of lib.books) {
    if (book.hidden || book.dismissedAt === book.lastOpenedAt) continue
    const mine = reads.get(book.id) ?? []
    if (!mine.length && book.ratio >= FINISHED_RATIO && !book.statusOverride) out.push({ book, kind: 'finished' })
    else if (mine.length && book.ratio > 0 && book.ratio < 0.5 && book.lastOpenedAt > lastFinishedAt(mine) + DAY_MS)
      out.push({ book, kind: 'reread' })
  }
  return out.sort((a, b) => b.book.lastOpenedAt - a.book.lastOpenedAt)
}
