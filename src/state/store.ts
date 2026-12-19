import { create } from 'zustand'
import { emptyLibrary, type CoverRecord, type ImportSummary, type Library, type Status } from '@/domain'
import { getTheme, type ThemeMode } from '@/lib/theme'

export type Tab = 'home' | 'library' | 'notes' | 'insights' | 'sync'
export type StatusFilter = Status | 'All'
export type NotesKind = 'Quotes' | 'Bookmarks' | 'Words'
export type SheetState =
  | { kind: 'book'; bookId: string }
  | { kind: 'import'; summary: ImportSummary }
  | { kind: 'export'; json: string }
  | { kind: 'scan'; text: string }
  | null

export interface AppState {
  loaded: boolean
  lib: Library
  covers: Record<string, CoverRecord>
  tab: Tab
  sheet: SheetState
  wrappedYear: number | null
  toast: string | null
  theme: ThemeMode
  busy: 'covers' | 'scan' | null
  filter: StatusFilter
  query: string
  notesKind: NotesKind
  insightsYear: number
  showAllReview: boolean
}

export const useStore = create<AppState>(() => ({
  loaded: false,
  lib: emptyLibrary(),
  covers: {},
  tab: 'home',
  sheet: null,
  wrappedYear: null,
  toast: null,
  theme: getTheme(),
  busy: null,
  filter: 'Reading',
  query: '',
  notesKind: 'Quotes',
  insightsYear: new Date().getFullYear(),
  showAllReview: false,
}))
