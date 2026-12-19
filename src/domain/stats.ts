import { booksById, readsByBook } from './library'
import type { Library, Note, ReadEntry, Word, YearStats } from './types'

const year = (t: number) => new Date(t).getFullYear()
const bucket = (hour: number): 0 | 1 | 2 | 3 => (hour >= 5 && hour < 10 ? 0 : hour >= 10 && hour < 18 ? 1 : hour >= 18 && hour < 21 ? 2 : 3)

export function yearStats(lib: Library, y: number): YearStats {
  const books = booksById(lib)
  const entries: ReadEntry[] = []
  let previousYearFinished = 0
  for (const r of lib.reads) {
    const book = books.get(r.bookId)
    if (!book || book.hidden) continue
    if (year(r.finishedAt) === y) entries.push({ book, read: r })
    else if (year(r.finishedAt) === y - 1 && r.kind === 'first') previousYearFinished++
  }
  const finished = entries.filter((e) => e.read.kind === 'first')
  const months = Array<number>(12).fill(0)
  entries.forEach((e) => months[new Date(e.read.finishedAt).getMonth()]++)
  const peak = Math.max(...months)
  const authors: Record<string, number> = {}
  entries.forEach((e) => { if (e.book.author) authors[e.book.author] = (authors[e.book.author] ?? 0) + 1 })
  const hours: YearStats['hours'] = [0, 0, 0, 0]
  finished.forEach((e) => hours[bucket(new Date(e.book.lastOpenedAt || e.read.finishedAt).getHours())]++)

  const inYear = <T extends { savedAt: number }>(x: T) => year(x.savedAt) === y
  const quotes = lib.quotes.filter(inYear)
  const perBook = new Map<string, number>()
  quotes.forEach((q) => perBook.set(q.bookId, (perBook.get(q.bookId) ?? 0) + 1))
  const top = [...perBook.entries()].sort((a, b) => b[1] - a[1])[0]
  const newest = <T extends { savedAt: number }>(list: T[]) => [...list].sort((a, b) => b.savedAt - a.savedAt)[0] ?? null

  return {
    year: y, entries, finished, rereads: entries.length - finished.length, months,
    bestMonth: peak > 0 ? months.indexOf(peak) : -1, authors, hours, previousYearFinished,
    pages: finished.reduce((n, e) => n + e.book.pages, 0),
    quoteCount: quotes.length, wordCount: lib.words.filter(inYear).length,
    mostQuoted: top && books.get(top[0]) ? { book: books.get(top[0])!, count: top[1] } : null,
    longest: [...entries].filter((e) => e.book.pages).sort((a, b) => b.book.pages - a.book.pages)[0] ?? null,
    featuredQuote: newest<Note>(quotes.filter((q) => q.text && q.text.length < 170)),
    featuredWord: newest<Word>(lib.words.filter((w) => inYear(w) && w.context)),
  }
}

export const yearsWithReads = (lib: Library): number[] => {
  const ys = new Set<number>([new Date().getFullYear()])
  lib.reads.forEach((r) => ys.add(year(r.finishedAt)))
  return [...ys].sort((a, b) => b - a)
}
export { readsByBook }
