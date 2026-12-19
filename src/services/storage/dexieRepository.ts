import type { Changes, CoverRecord, Library } from '@/domain'
import { TrackerDb } from './db'
import type { Repository } from './repository'

export class DexieRepository implements Repository {
  constructor(private db = new TrackerDb()) {}

  async loadLibrary(): Promise<Library> {
    const [books, reads, quotes, bookmarks, words, snapshots] = await Promise.all([
      this.db.books.toArray(), this.db.reads.toArray(), this.db.quotes.toArray(),
      this.db.bookmarks.toArray(), this.db.words.toArray(), this.db.snapshots.toArray(),
    ])
    return { books, reads, quotes, bookmarks, words, snapshots }
  }

  /** All writes happen in one transaction: an import is all or nothing. */
  async applyChanges(c: Changes): Promise<void> {
    const d = this.db
    await d.transaction('rw', [d.books, d.reads, d.quotes, d.bookmarks, d.words, d.snapshots], async () => {
      await d.books.bulkPut(c.books)
      await d.reads.bulkPut(c.reads)
      await d.reads.bulkDelete(c.removedReadIds)
      await d.quotes.bulkPut(c.quotes)
      await d.bookmarks.bulkPut(c.bookmarks)
      await d.words.bulkPut(c.words)
      await d.snapshots.bulkPut(c.snapshots)
    })
  }

  async replaceLibrary(lib: Library): Promise<void> {
    const d = this.db
    await d.transaction('rw', [d.books, d.reads, d.quotes, d.bookmarks, d.words, d.snapshots], async () => {
      await Promise.all([d.books.clear(), d.reads.clear(), d.quotes.clear(), d.bookmarks.clear(), d.words.clear(), d.snapshots.clear()])
      await d.books.bulkPut(lib.books)
      await d.reads.bulkPut(lib.reads)
      await d.quotes.bulkPut(lib.quotes)
      await d.bookmarks.bulkPut(lib.bookmarks)
      await d.words.bulkPut(lib.words)
      await d.snapshots.bulkPut(lib.snapshots)
    })
  }

  loadCovers = (): Promise<CoverRecord[]> => this.db.covers.toArray()
  saveCover = async (cover: CoverRecord): Promise<void> => { await this.db.covers.put(cover) }
  clearCovers = (): Promise<void> => this.db.covers.clear()
}
