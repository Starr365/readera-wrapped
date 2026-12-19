import type { SlideDef } from '../types'
import { Kicker, Line, Title } from '../parts'

export const word: SlideDef = {
  id: 'word', bg: 'from-wrap-11-a to-wrap-11-b', tone: 'light', available: ({ stats }) => stats.featuredWord !== null,
  render: ({ stats }) => (<><Kicker>A word you collected</Kicker><Title size="text-6xl" delay={0.15}>{stats.featuredWord!.word}</Title><Line delay={0.35}>“{stats.featuredWord!.context.slice(0, 170)}”</Line></>),
}
