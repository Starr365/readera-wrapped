import type { SlideDef } from '../types'
import { Kicker, delay } from '../parts'

export const authors: SlideDef = {
  id: 'authors', bg: 'from-wrap-7-a to-wrap-7-b', tone: 'light', available: ({ stats }) => Object.keys(stats.authors).length > 0,
  render: ({ stats }) => {
    const top = Object.entries(stats.authors).sort((a, b) => b[1] - a[1]).slice(0, 3)
    return (
      <>
        <Kicker>Authors you came back to</Kicker>
        <div className="mt-5 space-y-5">
          {top.map(([name, n], i) => (
            <div key={name} className="animate-rise" style={delay(0.1 + i * 0.15)}>
              <div className="flex justify-between gap-4 font-display text-2xl font-bold leading-tight"><span>{name}</span><span>{n}</span></div>
              <div className="mt-1.5 h-2 origin-left animate-growx rounded-full bg-current" style={{ width: `${(n / top[0][1]) * 100}%`, ...delay(0.35 + i * 0.15) }} />
            </div>
          ))}
        </div>
      </>
    )
  },
}
