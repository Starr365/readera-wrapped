import { plural } from '@/lib/format'
import type { SlideDef } from '../types'
import { Kicker, Title } from '../parts'

export const summary: SlideDef = {
  id: 'summary', bg: 'from-wrap-13-a to-wrap-13-b', tone: 'light', available: () => true,
  render: ({ stats, persona }) => (
    <>
      <Kicker>{stats.year} in books</Kicker>
      <Title size="text-[2.2rem]" delay={0.15}>
        {stats.finished.length} finished<br />{stats.rereads} {plural(stats.rereads, 'reread')}<br />{stats.quoteCount} {plural(stats.quoteCount, 'quote')} saved<br />{stats.wordCount} {plural(stats.wordCount, 'word')} learned
      </Title>
      {persona && <p className="mt-5 animate-rise font-display text-2xl font-bold" style={{ animationDelay: '0.5s' }}>{persona.name}</p>}
    </>
  ),
}
