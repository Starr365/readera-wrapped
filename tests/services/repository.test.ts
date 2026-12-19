import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { emptyLibrary, mergeBackup } from '@/domain'
import { importBackup } from '@/services/importService'
import { parseExport, exportLibrary } from '@/services/exportService'
import { BackupFormatError, parseBackup } from '@/services/readera/backupParser'
import { DexieRepository } from '@/services/storage/dexieRepository'
import { TrackerDb } from '@/services/storage/db'
import { buildBackup } from '../fixtures/buildBackup'

const blob = (bytes: Uint8Array) => new Blob([bytes.slice().buffer])

describe('storage and import', () => {
  it('persists an import and loads it back, and a second import merges instead of duplicating', async () => {
    const repo = new DexieRepository(new TrackerDb('test-1'))
    const bytes = buildBackup([{ sha: 'a', title: 'A', ratio: 0.5, lastRead: 10, quotes: [{ uri: 'q', body: 'hi' }] }])
    const first = await importBackup(blob(bytes), emptyLibrary(), repo, 100)
    expect(first.summary.newBooks).toBe(1)
    const again = await importBackup(blob(bytes), await repo.loadLibrary(), repo, 200)
    expect(again.summary.duplicate).toBe(true)
    const stored = await repo.loadLibrary()
    expect(stored.books).toHaveLength(1)
    expect(stored.quotes).toHaveLength(1)
    expect(stored.snapshots).toHaveLength(1)
  })
  it('rejects files that are not backups with a readable message', () => {
    expect(() => parseBackup(new TextEncoder().encode('not a zip'))).toThrow(BackupFormatError)
  })
  it('exports and restores the library', async () => {
    const lib = mergeBackup(emptyLibrary(), parseBackup(buildBackup([{ sha: 'a', title: 'A', lastRead: 5, ratio: 0.2 }])), 1)
    const text = exportLibrary({ ...emptyLibrary(), books: lib.changes.books }, [])
    expect(parseExport(text).library.books).toHaveLength(1)
    expect(() => parseExport('{"x":1}')).toThrow()
  })
})
