import type { SlideDef } from '../types'
import { Kicker, delay } from '../parts'

export const quote: SlideDef = {
  id: 'quote', bg: 'from-wrap-10-a to-wrap-10-b', tone: 'dark', available: ({ stats }) => stats.featuredQuote !== null,
  render: ({ stats }) => (
    <>
      <Kicker>A line you kept</Kicker>
      <blockquote className="mt-4 animate-rise font-display text-[1.7rem] leading-snug" style={delay(0.2)}>“{stats.featuredQuote!.text}”</blockquote>
    </>
  ),
}
