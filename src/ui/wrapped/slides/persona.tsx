import type { SlideDef } from '../types'
import { Kicker, Title, delay } from '../parts'

export const persona: SlideDef = {
  id: 'persona', bg: 'from-wrap-8-a to-wrap-8-b', tone: 'dark', available: ({ persona }) => persona !== null,
  render: ({ persona }) => (
    <>
      <Kicker>Your reading personality</Kicker>
      <Title size="text-[2.6rem]" delay={0.15}>{persona!.name}</Title>
      <div className="mt-6 space-y-3">
        {persona!.traits.map((t, i) => (
          <div key={t.title} className="animate-rise rounded-2xl bg-current/15 p-4" style={delay(0.4 + i * 0.2)}>
            <p className="font-display text-xl font-bold">{t.title}</p>
            <p className="mt-0.5 text-sm opacity-90">{t.reason}</p>
          </div>
        ))}
      </div>
    </>
  ),
}
