import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { emptyLibrary, applyChanges, mergeBackup, reviewInbox } from '@/domain'
import { parseBackup } from '@/services/readera/backupParser'

// Runs only when REAL_BAK points at a real ReadEra backup. Never commit that file.
const path = process.env.REAL_BAK
describe.skipIf(!path)('real backup', () => {
  it('imports without errors and keeps only PDF and EPUB, with no watermark text', () => {
    const { changes, summary } = mergeBackup(emptyLibrary(), parseBackup(new Uint8Array(readFileSync(path!))), 1)
    const lib = applyChanges(emptyLibrary(), changes)
    console.log('REAL', { books: lib.books.length, quotes: lib.quotes.length, words: lib.words.length, reads: lib.reads.length, review: reviewInbox(lib).length, summary })
    expect(lib.books.every((b) => b.format === 'PDF' || b.format === 'EPUB')).toBe(true)
    expect(lib.books.some((b) => /oceanofpdf/i.test(`${b.title} ${b.author}`))).toBe(false)
  })
})
