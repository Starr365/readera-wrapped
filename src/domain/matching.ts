import type { Book } from './types'

/** Normalised form of a file name, for matching picked files to books. */
export const normaliseName = (name: string): string =>
  name.replace(/\.[a-z0-9]{2,5}$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '')

export function matchByName(fileName: string, books: Book[]): Book | undefined {
  const key = normaliseName(fileName)
  if (!key) return undefined
  return books.find((b) => b.fileName && normaliseName(b.fileName) === key)
}
export const matchByChecksum = (sha1: string, books: Book[]): Book | undefined => books.find((b) => b.id === sha1)
