import {
  applyChanges, dismissReview, editDetails, hideBook, logRead, removeRead, bookStatus, readsByBook,
  setStatusOverride, type Changes, type CoverRecord, type StatusOverride,
} from '@/domain'
import { applyTheme, type ThemeMode } from '@/lib/theme'
import {
  exportLibrary, findOnlineCover, hasSharedFlag, importBackup, parseExport, repository, scanLocalFiles, takeSharedBackup,
} from '@/services'
import { useStore, type Tab } from './store'

const { setState: set, getState: get } = useStore
let toastTimer: ReturnType<typeof setTimeout> | undefined

export function showToast(message: string): void {
  clearTimeout(toastTimer)
  set({ toast: message })
  toastTimer = setTimeout(() => set({ toast: null }), 3600)
}
const messageOf = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback)

/** Apply a set of changes to memory and persist them. Every edit goes through here. */
async function commit(changes: Changes): Promise<void> {
  set({ lib: applyChanges(get().lib, changes) })
  await repository.applyChanges(changes)
}

export async function initApp(): Promise<void> {
  const [lib, covers] = await Promise.all([repository.loadLibrary(), repository.loadCovers()])
  set({ lib, covers: Object.fromEntries(covers.map((c) => [c.bookId, c])), loaded: true })
  if (hasSharedFlag()) {
    const file = await takeSharedBackup()
    if (file) await importFile(file)
  }
  void fetchOnlineCovers()
}

export const goTo = (tab: Tab) => set({ tab, query: '' })
export const closeSheet = () => set({ sheet: null })
export const openBook = (bookId: string) => set({ sheet: { kind: 'book', bookId } })
export const openWrapped = (year: number) => set({ wrappedYear: year })
export const closeWrapped = () => set({ wrappedYear: null })

export async function importFile(file: Blob): Promise<void> {
  try {
    const result = await importBackup(file, get().lib, repository)
    set({ lib: result.library, sheet: { kind: 'import', summary: result.summary }, tab: 'home' })
    void fetchOnlineCovers()
  } catch (e) {
    showToast(messageOf(e, 'The backup could not be imported.'))
  }
}

export const confirmFinished = (bookId: string) => {
  const book = get().lib.books.find((b) => b.id === bookId)
  if (!book) return
  const now = Date.now()
  showToast('Marked as finished')
  return commit(logRead(get().lib, bookId, book.haveReadAt || book.lastOpenedAt || now, now))
}
export const logReadOn = (bookId: string, finishedAt: number) => commit(logRead(get().lib, bookId, finishedAt, Date.now()))
export const deleteRead = (readId: string) => commit(removeRead(readId))
export const dismiss = (bookId: string) => commit(dismissReview(get().lib, bookId, Date.now()))
export const setStatus = (bookId: string, s: StatusOverride | undefined) => commit(setStatusOverride(get().lib, bookId, s, Date.now()))
export const saveDetails = async (bookId: string, title: string, author: string) => {
  await commit(editDetails(get().lib, bookId, title, author, Date.now()))
  showToast('Details saved')
}
export const hide = async (bookId: string) => {
  await commit(hideBook(get().lib, bookId, Date.now()))
  set({ sheet: null })
  showToast('Hidden. Importing again will not bring it back.')
}

async function storeCover(cover: CoverRecord): Promise<void> {
  await repository.saveCover(cover)
  set({ covers: { ...get().covers, [cover.bookId]: cover } })
}

/** Online fallback for books that have no cover yet. */
export async function fetchOnlineCovers(): Promise<void> {
  if (get().busy) return
  const { lib, covers } = get()
  const reads = readsByBook(lib)
  const todo = lib.books.filter((b) => !b.hidden && !covers[b.id] && bookStatus(b, reads.get(b.id)) !== 'Just opened')
  if (!todo.length) return
  set({ busy: 'covers' })
  let found = 0
  for (const book of todo) {
    const r = await findOnlineCover(book)
    if (r.kind === 'offline') { if (!found) showToast('Could not reach the cover services. Try again online.'); break }
    await storeCover(r.kind === 'found'
      ? { bookId: book.id, source: r.source, url: r.url, checkedAt: Date.now() }
      : { bookId: book.id, source: 'none', checkedAt: Date.now() })
    if (r.kind === 'found') found++
    await new Promise((res) => setTimeout(res, 250))
  }
  set({ busy: null })
  if (found) showToast(`Found ${found} covers online`)
}

/** Local files first: covers read from the reader's own book files. */
export async function scanFiles(files: File[]): Promise<void> {
  if (!files.length) return
  set({ busy: 'scan' })
  try {
    const r = await scanLocalFiles(files, get().lib.books, storeCover)
    const lines = [`Matched ${r.matched} of ${r.scanned} files and made ${r.covers} covers.`]
    if (r.matchedByChecksum) lines.push(`${r.matchedByChecksum} matched by checksum rather than file name.`)
    if (r.unmatched.length) lines.push(`Not matched: ${r.unmatched.slice(0, 5).join(', ')}${r.unmatched.length > 5 ? '…' : ''}`)
    set({ sheet: { kind: 'scan', text: lines.join('\n') } })
  } catch (e) {
    showToast(messageOf(e, 'Scanning failed.'))
  } finally {
    set({ busy: null })
  }
}

export function exportData(): void {
  const json = exportLibrary(get().lib, Object.values(get().covers))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  a.download = `reading-tracker-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  set({ sheet: { kind: 'export', json } })
}
export async function restoreData(file: Blob): Promise<void> {
  try {
    const { library, covers } = parseExport(await file.text())
    await repository.replaceLibrary(library)
    await repository.clearCovers()
    for (const c of covers) await repository.saveCover(c)
    set({ lib: library, covers: Object.fromEntries(covers.map((c) => [c.bookId, c])) })
    showToast('Restored')
  } catch (e) {
    showToast(messageOf(e, 'Restore failed.'))
  }
}
export function setThemeMode(mode: ThemeMode): void {
  applyTheme(mode)
  set({ theme: mode })
}
