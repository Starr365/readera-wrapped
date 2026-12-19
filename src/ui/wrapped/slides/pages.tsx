import type { SlideDef } from '../types'
import { Huge, Kicker, Line, Quiet } from '../parts'

export const pages: SlideDef = {
  id: 'pages', bg: 'from-wrap-3-a to-wrap-3-b', tone: 'light', available: ({ stats }) => stats.pages > 0,
  render: ({ stats }) => (<><Kicker>That adds up to</Kicker><Huge value={stats.pages} /><Line>pages across the books you finished.</Line><Quiet>Page counts are as ReadEra reports them.</Quiet></>),
}
