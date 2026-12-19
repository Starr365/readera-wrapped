import type { CSSProperties, ReactNode } from 'react'
import { useCountUp } from '@/hooks/useCountUp'

/** Building blocks shared by all slides. Content rises in on a staggered delay. */
const at = (delay: number): CSSProperties => ({ animationDelay: `${delay}s` })

export const Kicker = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <p className="animate-rise text-lg font-semibold opacity-85" style={at(delay)}>{children}</p>
)
export const Huge = ({ value, delay = 0.1 }: { value: number; delay?: number }) => {
  const n = useCountUp(value)
  return <p className="animate-rise font-display text-[clamp(6rem,34vw,10.5rem)] font-bold leading-[0.9]" style={at(delay)}>{n.toLocaleString()}</p>
}
export const Title = ({ children, delay = 0.15, size = 'text-4xl' }: { children: ReactNode; delay?: number; size?: string }) => (
  <p className={`animate-rise font-display font-bold leading-[1.1] ${size}`} style={at(delay)}>{children}</p>
)
export const Line = ({ children, delay = 0.3 }: { children: ReactNode; delay?: number }) => (
  <p className="mt-3 animate-rise text-xl leading-snug" style={at(delay)}>{children}</p>
)
export const Quiet = ({ children, delay = 0.6 }: { children: ReactNode; delay?: number }) => (
  <p className="mt-8 animate-rise text-sm opacity-75" style={at(delay)}>{children}</p>
)
export const delay = at
