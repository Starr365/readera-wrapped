/** Composition root: the one place that decides which implementation backs each service. */
import { DexieRepository } from './storage/dexieRepository'
import type { Repository } from './storage/repository'

export const repository: Repository = new DexieRepository()

export { importBackup } from './importService'
export { exportLibrary, parseExport } from './exportService'
export { findOnlineCover } from './covers/onlineCovers'
export { scanLocalFiles } from './covers/localCovers'
export { hasSharedFlag, takeSharedBackup } from './shareIntake'
export { BackupFormatError } from './readera/backupParser'
