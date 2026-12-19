import Dexie, { type Table } from 'dexie'
import type { Book, CoverRecord, Note, Read, Snapshot, Word } from '@/domain'

export class TrackerDb extends Dexie {
  books!: Table<Book, string>
  reads!: Table<Read, string>
  quotes!: Table<Note, string>
  bookmarks!: Table<Note, string>
  words!: Table<Word, string>
  snapshots!: Table<Snapshot, number>
  covers!: Table<CoverRecord, string>

  constructor(name = 'reading-tracker') {
    super(name)
    // Add new versions below; never edit a shipped version. Dexie migrates existing data.
    this.version(1).stores({
      books: 'id, lastOpenedAt',
      reads: 'id, bookId, finishedAt',
      quotes: 'id, bookId, savedAt',
      bookmarks: 'id, bookId',
      words: 'id, bookId, savedAt',
      snapshots: 'backupDate',
      covers: 'bookId',
    })
  }
}
