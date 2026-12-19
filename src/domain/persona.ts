import { MONTHS } from '@/config/constants'
import { percent, plural } from '@/lib/format'
import type { Persona, YearStats } from './types'

const WHEN = ['Early-Bird', 'Daytime', 'Evening', 'Night-Owl'] as const
const WHEN_TEXT = ['between 5 and 10am', 'during the day', 'between 6 and 9pm', 'after 9pm']

/** Reading personality from three signals: when, pace, taste. Every trait carries its reason. */
export function buildPersona(s: YearStats): Persona | null {
  const total = s.entries.length
  if (total < 2) return null
  const activeMonths = s.months.filter(Boolean).length
  const peak = Math.max(...s.months)
  const share = peak / total
  const peakHours = Math.max(...s.hours)
  const hourIdx = s.hours.indexOf(peakHours)
  const when = s.finished.length >= 3 ? WHEN[hourIdx] : ''

  const pace = total >= 4 && share >= 0.5
    ? { label: 'Binger', why: `${percent(share)}% of your reads landed in ${MONTHS[s.bestMonth]}.` }
    : activeMonths >= 6
      ? { label: 'Pacer', why: `You finished books in ${activeMonths} different months.` }
      : { label: 'Sprinter', why: `Your reading came in bursts across ${activeMonths} ${plural(activeMonths, 'month')}.` }

  const counts = Object.values(s.authors)
  const topShare = counts.length ? Math.max(...counts) / total : 0
  const taste = total >= 4 && topShare >= 0.4
    ? { label: 'Loyalist', why: `${percent(topShare)}% of your reads were by one author.` }
    : counts.length / total >= 0.8 && total >= 5
      ? { label: 'Explorer', why: `${counts.length} different authors across ${total} reads.` }
      : { label: 'Mixed taste', why: `${counts.length} ${plural(counts.length, 'author')} across ${total} reads.` }

  const traits = []
  if (when) traits.push({
    title: when === 'Night-Owl' ? 'Night owl' : when === 'Early-Bird' ? 'Early bird' : `${when} reader`,
    reason: `${peakHours} of ${s.finished.length} finished books were last opened ${WHEN_TEXT[hourIdx]}.`,
  })
  traits.push({ title: `Pace: ${pace.label}`, reason: pace.why }, { title: `Taste: ${taste.label}`, reason: taste.why })
  return { name: `The ${when ? `${when} ` : ''}${pace.label}`, traits }
}
