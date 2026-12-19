import type { Book } from '@/domain'

export type OnlineResult =
  | { kind: 'found'; url: string; source: 'openlibrary' | 'google' }
  | { kind: 'none' }
  | { kind: 'offline' }

/** The title without subtitle or "by author" tails, which hurt search matches. */
const searchTitle = (b: Book) => b.title.split(/[:(–—]/)[0].replace(/\bby\b.*$/i, '').trim()
const firstAuthor = (b: Book) => b.author.split(/[,;&]/)[0].trim()

/**
 * Open Library first, Google Books second. "none" is only returned when a service
 * answered but had no cover, so a failed network call is never cached as "no cover".
 */
export async function findOnlineCover(book: Book): Promise<OnlineResult> {
  const title = searchTitle(book)
  const author = firstAuthor(book)
  let reached = false
  try {
    const q = `https://openlibrary.org/search.json?limit=3&fields=cover_i,title&title=${encodeURIComponent(title)}${author ? `&author=${encodeURIComponent(author)}` : ''}`
    const res = await fetch(q)
    if (res.ok) {
      reached = true
      const hit = ((await res.json()).docs as { cover_i?: number }[] | undefined)?.find((d) => d.cover_i)
      if (hit?.cover_i) return { kind: 'found', source: 'openlibrary', url: `https://covers.openlibrary.org/b/id/${hit.cover_i}-M.jpg` }
    }
  } catch { /* try the next service */ }
  try {
    const q = `https://www.googleapis.com/books/v1/volumes?maxResults=3&q=${encodeURIComponent(`intitle:${title}${author ? ` inauthor:${author}` : ''}`)}`
    const res = await fetch(q)
    if (res.ok) {
      reached = true
      const items = (await res.json()).items as { volumeInfo?: { imageLinks?: { thumbnail?: string } } }[] | undefined
      const thumb = items?.find((i) => i.volumeInfo?.imageLinks?.thumbnail)?.volumeInfo?.imageLinks?.thumbnail
      if (thumb) return { kind: 'found', source: 'google', url: thumb.replace('http:', 'https:') }
    }
  } catch { /* offline */ }
  return reached ? { kind: 'none' } : { kind: 'offline' }
}
