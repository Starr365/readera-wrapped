/** Domain types. These describe the product, not the database or the screen. */
export type Format = 'PDF' | 'EPUB'
export type Status = 'Reading' | 'Finished' | 'Want to read' | 'Dropped' | 'Just opened'
export type StatusOverride = 'Reading' | 'Want to read' | 'Dropped'
export type ReadKind = 'first' | 'reread'
export type ReadSource = 'readera' | 'manual'

export interface Book {
  id: string // ReadEra checksum: the stable identity of a book
  title: string
  author: string
  format: Format
  fileName: string
  ratio: number // 0..1 reading position
  page: number
  pages: number
  lastOpenedAt: number
  haveReadAt: number
  toReadAt: number
  statusOverride?: StatusOverride
  hidden?: boolean
  titleEdited?: boolean
  authorEdited?: boolean
  dismissedAt?: number // review prompt dismissed for this lastOpenedAt
  autoReadLogged?: boolean
  createdAt: number
  updatedAt: number
}

export interface Read {
  id: string
  bookId: string
  finishedAt: number
  kind: ReadKind
  source: ReadSource
  createdAt: number
  updatedAt: number
}

/** A saved quote or a bookmark. */
export interface Note {
  id: string
  bookId: string
  text: string
  page: number
  savedAt: number
}

export interface Word {
  id: string
  word: string
  context: string
  bookId: string
  savedAt: number
}

export interface Snapshot {
  backupDate: number
  importedAt: number
  device: string
  booksTracked: number
}

export interface CoverRecord {
  bookId: string
  source: 'local' | 'openlibrary' | 'google' | 'none'
  url?: string
  dataUrl?: string
  checkedAt: number
}

export interface Library {
  books: Book[]
  reads: Read[]
  quotes: Note[]
  bookmarks: Note[]
  words: Word[]
  snapshots: Snapshot[]
}

/** A set of writes. Domain functions return these; services persist them. */
export interface Changes {
  books: Book[]
  reads: Read[]
  removedReadIds: string[]
  quotes: Note[]
  bookmarks: Note[]
  words: Word[]
  snapshots: Snapshot[]
}

/** Neutral shape produced by the backup parser. The domain never sees ReadEra JSON. */
export interface ParsedDoc {
  id: string
  format: string
  title: string
  author: string
  fileName: string
  ratio: number
  page: number
  pages: number
  lastOpenedAt: number
  haveReadAt: number
  toReadAt: number
  quotes: Note[]
  bookmarks: Note[]
}
export interface ParsedBackup {
  backupDate: number
  device: string
  docs: ParsedDoc[]
  words: Word[]
}

export interface ImportSummary {
  newBooks: number
  updatedBooks: number
  progressed: number
  newQuotes: number
  newWords: number
  needsReview: number
  duplicate: boolean
}

export interface ReadEntry {
  book: Book
  read: Read
}
export interface YearStats {
  year: number
  entries: ReadEntry[]
  finished: ReadEntry[]
  rereads: number
  months: number[]
  bestMonth: number
  authors: Record<string, number>
  hours: [number, number, number, number] // early, daytime, evening, night
  previousYearFinished: number
  pages: number
  quoteCount: number
  wordCount: number
  mostQuoted: { book: Book; count: number } | null
  longest: ReadEntry | null
  featuredQuote: Note | null
  featuredWord: Word | null
}
export interface PersonaTrait {
  title: string
  reason: string
}
export interface Persona {
  name: string
  traits: PersonaTrait[]
}
export interface ReviewItem {
  book: Book
  kind: 'finished' | 'reread'
}
