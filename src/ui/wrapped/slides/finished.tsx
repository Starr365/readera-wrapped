import { plural } from '@/lib/format'
import type { SlideDef } from '../types'
import { Huge, Kicker, Line } from '../parts'

export const finished: SlideDef = {
  id: 'finished', bg: 'from-wrap-2-a to-wrap-2-b', tone: 'light', available: ({ stats }) => stats.entries.length > 0,
  render: ({ stats }) => {
    const n = stats.finished.length
    const diff = stats.previousYearFinished ? n - stats.previousYearFinished : null
    return (
      <>
        <Kicker>You finished</Kicker>
        <Huge value={n} />
        <Line>{plural(n, 'book')}{stats.rereads ? `, and went back to ${stats.rereads} old ${plural(stats.rereads, 'favourite')}` : ''}.</Line>
        {diff !== null && <Line delay={0.5}>{diff > 0 ? `That’s ${diff} more than ${stats.year - 1}.` : diff < 0 ? `${-diff} fewer than ${stats.year - 1}, but who’s counting.` : `The same as ${stats.year - 1}.`}</Line>}
      </>
    )
  },
}
