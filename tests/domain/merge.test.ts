import { describe, expect, it } from 'vitest'
import { applyChanges, dismissReview, editDetails, emptyLibrary, logRead, mergeBackup, reviewInbox } from '@/domain'
import { parseBackup } from '@/services/readera/backupParser'
import { buildBackup } from '../fixtures/buildBackup'

const DAY = 86_400_000
const import_ = (lib = emptyLibrary(), docs: Parameters<typeof buildBackup>[0], date = 1000, now = 5000, words?: Parameters<typeof buildBackup>[1]) => {
  const { changes, summary } = mergeBackup(lib, parseBackup(buildBackup(docs, { date, ...words })), now)
  return { lib: applyChanges(lib, changes), summary, changes }
}
const A = { sha: 'a', title: 'Book A', authors: 'Ann', ratio: 0.4, lastRead: 100, quotes: [{ uri: 'q1', body: 'hello' }] }

describe('mergeBackup', () => {
  it('tracks opened PDF and EPUB books and ignores everything else', () => {
    const r = import_(undefined, [A, { sha: 'w', format: 'DOCX', lastRead: 5 }, { sha: 'u', lastRead: 0 }, { sha: 'p', format: 'PDF', lastRead: 9 }])
    expect(r.lib.books.map((b) => b.id).sort()).toEqual(['a', 'p'])
  })
  it('is idempotent: importing the same backup twice changes nothing', () => {
    const one = import_(undefined, [A], 1000)
    const two = import_(one.lib, [A], 1000, 9000)
    expect(two.summary.duplicate).toBe(true)
    expect(two.lib.books).toHaveLength(1)
    expect(two.lib.quotes).toHaveLength(1)
    expect(two.lib.snapshots).toHaveLength(1)
    expect(two.summary.newQuotes).toBe(0)
  })
  it('keeps reader-owned data when a newer backup arrives', () => {
    let lib = import_(undefined, [A], 1000).lib
    lib = applyChanges(lib, logRead(lib, 'a', 777, 6000))
    lib = applyChanges(lib, editDetails(lib, 'a', 'My title', 'Me', 6000))
    const next = import_(lib, [{ ...A, ratio: 0.9, quotes: [...A.quotes, { uri: 'q2', body: 'new' }] }], 2000, 7000)
    const book = next.lib.books[0]
    expect(book.title).toBe('My title')
    expect(book.ratio).toBe(0.9)
    expect(next.lib.reads).toHaveLength(1)
    expect(next.summary).toMatchObject({ progressed: 1, newQuotes: 1, duplicate: false })
    expect(next.lib.snapshots).toHaveLength(2)
  })
  it('never deletes books or notes that are missing from a later backup', () => {
    const lib = import_(undefined, [A, { sha: 'b', title: 'B', lastRead: 5, ratio: 0.1 }]).lib
    const next = import_(lib, [{ sha: 'b', title: 'B', lastRead: 6, ratio: 0.2 }], 2000, 7000)
    expect(next.lib.books).toHaveLength(2)
    expect(next.lib.quotes).toHaveLength(1)
  })
  it('turns a ReadEra have-read mark into one read, once', () => {
    const doc = { sha: 'f', title: 'F', ratio: 1, lastRead: 50, haveRead: 60 }
    const one = import_(undefined, [doc])
    const two = import_(one.lib, [doc], 2000, 9000)
    expect(two.lib.reads).toHaveLength(1)
    expect(two.lib.reads[0]).toMatchObject({ kind: 'first', source: 'readera', finishedAt: 60 })
  })
  it('cleans watermarked file names into title and author', () => {
    const r = import_(undefined, [{ sha: 'n', fileName: '_OceanofPDF.com_Next_Of_Kin_-_Hannah_Bonam-Young', lastRead: 1, ratio: 0.2 }])
    expect(r.lib.books[0]).toMatchObject({ title: 'Next Of Kin', author: 'Hannah Bonam-Young' })
  })
  it('drops saved words that belong to untracked formats', () => {
    const r = import_(undefined, [A, { sha: 'w', format: 'DOCX', lastRead: 5 }], 1000, 5000, { words: [{ uri: 'w1', word: 'keep', doc: 'a', ctx: 'x' }, { uri: 'w2', word: 'drop', doc: 'w', ctx: 'y' }] })
    expect(r.lib.words.map((w) => w.word)).toEqual(['keep'])
  })
})

describe('review inbox', () => {
  it('asks about near-finished books, once, until they are opened again', () => {
    let lib = import_(undefined, [{ sha: 'x', title: 'X', ratio: 0.99, lastRead: 100 }]).lib
    expect(reviewInbox(lib)).toHaveLength(1)
    lib = applyChanges(lib, dismissReview(lib, 'x', 1))
    expect(reviewInbox(lib)).toHaveLength(0)
    lib = import_(lib, [{ sha: 'x', title: 'X', ratio: 0.99, lastRead: 200 }], 2000).lib
    expect(reviewInbox(lib)).toHaveLength(1)
  })
  it('detects a possible reread after a finished book restarts', () => {
    let lib = import_(undefined, [{ sha: 'r', title: 'R', ratio: 1, lastRead: 100, haveRead: 100 }]).lib
    lib = import_(lib, [{ sha: 'r', title: 'R', ratio: 0.05, lastRead: 100 + 3 * DAY, haveRead: 100 }], 2000).lib
    expect(reviewInbox(lib)[0]).toMatchObject({ kind: 'reread' })
  })
})
