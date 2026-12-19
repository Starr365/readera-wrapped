import { describe, expect, it } from 'vitest'
import { applyChanges, buildPersona, emptyLibrary, mergeBackup, noChanges, yearStats, type Library } from '@/domain'
import { parseBackup } from '@/services/readera/backupParser'
import { buildBackup } from '../fixtures/buildBackup'

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m, d, h).getTime()

function libWith(reads: { sha: string; author: string; finished: number; last: number; pages?: number }[]): Library {
  const docs = reads.map((r) => ({ sha: r.sha, title: r.sha, authors: r.author, ratio: 1, lastRead: r.last, haveRead: r.finished, pages: r.pages ?? 100 }))
  const { changes } = mergeBackup(emptyLibrary(), parseBackup(buildBackup(docs)), 1)
  return applyChanges(emptyLibrary(), { ...noChanges(), ...changes })
}

describe('yearStats and persona', () => {
  const lib = libWith([
    { sha: 'a', author: 'X', finished: at(2026, 11, 2), last: at(2026, 11, 2, 23), pages: 300 },
    { sha: 'b', author: 'X', finished: at(2026, 11, 9), last: at(2026, 11, 9, 22) },
    { sha: 'c', author: 'X', finished: at(2026, 11, 15), last: at(2026, 11, 15, 1) },
    { sha: 'd', author: 'Y', finished: at(2026, 11, 20), last: at(2026, 11, 20, 23) },
    { sha: 'e', author: 'Z', finished: at(2025, 5, 3), last: at(2025, 5, 3) },
  ])
  const s = yearStats(lib, 2026)
  it('counts a year from confirmed reads only', () => {
    expect(s.finished).toHaveLength(4)
    expect(s.previousYearFinished).toBe(1)
    expect(s.bestMonth).toBe(11)
    expect(s.pages).toBe(600)
    expect(s.longest?.book.id).toBe('a')
  })
  it('builds a personality with a reason for each trait', () => {
    const p = buildPersona(s)!
    expect(p.name).toBe('The Night-Owl Binger')
    expect(p.traits.map((t) => t.title)).toEqual(['Night owl', 'Pace: Binger', 'Taste: Loyalist'])
    p.traits.forEach((t) => expect(t.reason.length).toBeGreaterThan(10))
  })
  it('returns no personality when there is too little data', () => {
    expect(buildPersona(yearStats(lib, 2030))).toBeNull()
  })
})
