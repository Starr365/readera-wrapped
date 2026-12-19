import { applyChanges, mergeBackup, type Changes, type ImportSummary, type Library } from '@/domain'
import { parseBackup } from './readera/backupParser'
import type { Repository } from './storage/repository'

export interface ImportResult {
  changes: Changes
  summary: ImportSummary
  library: Library
}

/** Parse a backup file, merge it into the library, persist atomically. */
export async function importBackup(file: Blob, lib: Library, repo: Repository, now = Date.now()): Promise<ImportResult> {
  const parsed = parseBackup(new Uint8Array(await file.arrayBuffer()))
  const { changes, summary } = mergeBackup(lib, parsed, now)
  await repo.applyChanges(changes)
  return { changes, summary, library: applyChanges(lib, changes) }
}
