import type { ReactNode } from 'react'
import type { CoverRecord, Persona, YearStats } from '@/domain'

export interface SlideContext {
  stats: YearStats
  persona: Persona | null
  covers: Record<string, CoverRecord>
}
/** One Wrapped slide. To add a slide, create a file that exports one of these and list it in slides/index.ts. */
export interface SlideDef {
  id: string
  bg: string // literal Tailwind gradient classes, e.g. 'from-wrap-1-a to-wrap-1-b'
  tone: 'dark' | 'light' // dark slides use light text and the reverse
  available: (c: SlideContext) => boolean
  render: (c: SlideContext) => ReactNode
}
