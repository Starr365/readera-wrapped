import { formatDate } from '@/lib/format'
import type { SlideDef } from '../types'
import { Kicker, Line, Title } from '../parts'

export const firstLast: SlideDef = {
  id: 'first-last', bg: 'from-wrap-4-a to-wrap-4-b', tone: 'light', available: ({ stats }) => stats.finished.length > 0,
  render: ({ stats }) => {
    const sorted = [...stats.finished].sort((a, b) => a.read.finishedAt - b.read.finishedAt)
    const first = sorted[0]
    const last = sorted[sorted.length - 1]
    return (
      <>
        <Kicker>The year opened with</Kicker>
        <Title delay={0.15}>{first.book.title}</Title>
        <Line delay={0.25}>{formatDate(first.read.finishedAt)}</Line>
        <div className="mt-10"><Kicker delay={0.55}>and closed with</Kicker></div>
        <Title delay={0.7}>{last.book.title}</Title>
        <Line delay={0.8}>{formatDate(last.read.finishedAt)}</Line>
      </>
    )
  },
}
