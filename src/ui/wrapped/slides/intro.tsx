import type { SlideDef } from '../types'
import { Huge, Kicker, Quiet, Title } from '../parts'

export const intro: SlideDef = {
  id: 'intro', bg: 'from-wrap-1-a to-wrap-1-b', tone: 'dark', available: () => true,
  render: ({ stats }) => (<><Kicker>Your reading year</Kicker><Huge value={stats.year} /><Title delay={0.4}>Wrapped</Title><Quiet>Tap to continue</Quiet></>),
}
