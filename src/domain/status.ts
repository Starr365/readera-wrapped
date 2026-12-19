import type { Book, Read, Status } from './types'

export function bookStatus(book: Book, reads: Read[] = []): Status {
  if (book.statusOverride) return book.statusOverride
  if (reads.length) return 'Finished'
  if (book.toReadAt) return 'Want to read'
  return book.ratio > 0 ? 'Reading' : 'Just opened'
}
export const lastFinishedAt = (reads: Read[] = []): number =>
  reads.reduce((m, r) => Math.max(m, r.finishedAt), 0)
