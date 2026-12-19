import type { SlideDef } from '../types'
import { Kicker, Quiet, delay } from '../parts'

const LABELS = ['Early morning', 'Daytime', 'Evening', 'Night']

export const timeOfDay: SlideDef = {
  id: 'time-of-day', bg: 'from-wrap-6-a to-wrap-6-b', tone: 'dark', available: ({ stats }) => stats.finished.length >= 3,
  render: ({ stats }) => {
    const peak = Math.max(...stats.hours)
    return (
      <>
        <Kicker>When you finish books</Kicker>
        <div className="mt-6 space-y-5">
          {stats.hours.map((v, i) => (
            <div key={i} className="animate-rise" style={delay(0.1 + i * 0.12)}>
              <div className={`flex justify-between font-display text-2xl font-bold ${v === peak ? '' : 'opacity-60'}`}><span>{LABELS[i]}</span><span>{v}</span></div>
              <div className={`mt-1.5 h-2 origin-left animate-growx rounded-full bg-current ${v === peak ? '' : 'opacity-40'}`} style={{ width: `${(v / peak) * 100}%`, ...delay(0.3 + i * 0.12) }} />
            </div>
          ))}
        </div>
        <Quiet delay={0.9}>Based on when you last opened each finished book.</Quiet>
      </>
    )
  },
}
