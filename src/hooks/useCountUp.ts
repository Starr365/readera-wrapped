import { useEffect, useState } from 'react'

/** Counts from 0 to `target`. Jumps straight to the end if the reader prefers reduced motion. */
export function useCountUp(target: number, ms = 1000): number {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); return }
    let frame = 0
    const start = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms)
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])
  return value
}
