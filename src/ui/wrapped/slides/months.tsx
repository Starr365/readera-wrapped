import { MONTHS } from '@/config/constants'
import { plural } from '@/lib/format'
import type { SlideDef } from '../types'
import { Kicker, Line, Title, delay } from '../parts'

export const months: SlideDef = {
  id: 'months', bg: 'from-wrap-5-a to-wrap-5-b', tone: 'dark', available: ({ stats }) => stats.bestMonth >= 0,
  render: ({ stats }) => {
    const peak = Math.max(...stats.months)
    return (
      <>
        <Kicker>Your biggest month</Kicker>
        <Title size="text-5xl" delay={0.1}>{MONTHS[stats.bestMonth]}</Title>
        <Line delay={0.2}>{peak} {plural(peak, 'book')} finished</Line>
        <div className="mb-1.5 mt-8 flex h-44 items-end gap-1.5">
          {stats.months.map((v, i) => (
            <div key={i} className={`flex-1 origin-bottom animate-grow rounded-t-md bg-current ${i === stats.bestMonth ? '' : 'opacity-40'}`} style={{ height: `${Math.max(3, (v / peak) * 100)}%`, ...delay(0.3 + i * 0.05) }} />
          ))}
        </div>
        <div className="flex gap-1.5 text-[11px]">{MONTHS.map((m) => <span key={m} className="flex-1 text-center">{m[0]}</span>)}</div>
      </>
    )
  },
}
