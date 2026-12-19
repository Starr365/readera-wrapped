import type { Changes, CoverRecord, Library } from '@/domain'

/**
 * The storage port. The app only knows this interface.
 * Version 1 uses IndexedDB (dexieRepository.ts). Version 2 adds a synced cloud
 * implementation, and a React Native build can use SQLite, without touching screens.
 */
export interface Repository {
  loadLibrary(): Promise<Library>
  applyChanges(changes: Changes): Promise<void>
  replaceLibrary(lib: Library): Promise<void>
  loadCovers(): Promise<CoverRecord[]>
  saveCover(cover: CoverRecord): Promise<void>
  clearCovers(): Promise<void>
}
