import type { SlideDef } from '../types'
import { Kicker, Line, Title } from '../parts'

export const longest: SlideDef = {
  id: 'longest', bg: 'from-wrap-9-a to-wrap-9-b', tone: 'dark', available: ({ stats }) => stats.longest !== null,
  render: ({ stats }) => (<><Kicker>Your longest read</Kicker><Title delay={0.15}>{stats.longest!.book.title}</Title><Line>{stats.longest!.book.pages} pages. You stayed the course.</Line></>),
}
