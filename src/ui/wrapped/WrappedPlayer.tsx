import { useEffect, useMemo, useState } from 'react'
import { WRAPPED_SLIDE_MS } from '@/config/constants'
import { buildPersona, yearStats } from '@/domain'
import { closeWrapped, showToast } from '@/state/actions'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '@/state/store'
import { Icon } from '../components/icons'
import { SLIDES } from './slides'

/** Full-screen story: tap right to advance, left to go back, auto-advances unless motion is reduced. */
export function WrappedPlayer({ year }: { year: number }) {
  const { lib, covers } = useStore(useShallow((s) => ({ lib: s.lib, covers: s.covers })))
  const stats = useMemo(() => yearStats(lib, year), [lib, year])
  const ctx = useMemo(() => ({ stats, persona: buildPersona(stats), covers }), [stats, covers])
  const slides = useMemo(() => (stats.entries.length ? SLIDES.filter((s) => s.available(ctx)) : []), [stats, ctx])
  const [i, setI] = useState(0)
  const last = slides.length - 1

  useEffect(() => {
    if (!slides.length || i >= last || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => setI(i + 1), WRAPPED_SLIDE_MS)
    return () => clearTimeout(t)
  }, [i, last, slides.length])

  if (!slides.length) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas p-8 text-center">
        <div>
          <p className="font-display text-3xl font-bold">No {year} reads yet</p>
          <p className="mt-2 text-ink-muted">Confirm finished books on Home and your Wrapped will build from them.</p>
          <button onClick={closeWrapped} className="mt-6 rounded-xl bg-accent px-6 py-3 font-bold text-accent-ink">Close</button>
        </div>
      </div>
    )
  }

  const slide = slides[i]
  const go = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const next = i + (e.clientX - r.left < r.width / 3 ? -1 : 1)
    if (next >= slides.length) closeWrapped()
    else setI(Math.max(0, next))
  }
  const share = async () => {
    const text = `My ${year} in books: ${stats.finished.length} finished, ${stats.rereads} reread${stats.rereads === 1 ? '' : 's'}, ${stats.quoteCount} quotes saved, ${stats.wordCount} words learned.`
    try { if (navigator.share) { await navigator.share({ text }); return } } catch (e) { if ((e as Error).name === 'AbortError') return }
    try { await navigator.clipboard.writeText(text); showToast('Copied to clipboard') } catch { showToast(text) }
  }

  return (
    <div onClick={go} className={`fixed inset-0 z-50 mx-auto flex max-w-[480px] cursor-pointer flex-col overflow-hidden bg-linear-to-br px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(0.9rem,env(safe-area-inset-top))] ${slide.bg} ${slide.tone === 'dark' ? 'text-wrap-on-dark' : 'text-wrap-on-light'}`}>
      <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 animate-drift rounded-full bg-current opacity-10 blur-3xl" />
      <div className="relative flex gap-1">
        {slides.map((s, k) => (
          <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-current/25">
            <span className={`block h-full bg-current ${k < i ? 'w-full' : k === i ? 'animate-seg motion-reduce:w-full' : 'w-0'}`} />
          </span>
        ))}
      </div>
      <button onClick={(e) => { e.stopPropagation(); closeWrapped() }} aria-label="Close" className="absolute right-3 top-[max(1.6rem,calc(env(safe-area-inset-top)+0.9rem))] z-10 p-2">
        <Icon name="close" className="h-6 w-6" />
      </button>
      <div key={slide.id} className="relative flex flex-1 flex-col justify-center">{slide.render(ctx)}</div>
      {i === last && (
        <div className="relative flex justify-center pt-2">
          <button onClick={(e) => { e.stopPropagation(); void share() }} className="rounded-xl bg-current px-8 py-3 font-bold">
            <span className={slide.tone === 'dark' ? 'text-wrap-on-light' : 'text-wrap-on-dark'}>Share</span>
          </button>
        </div>
      )}
    </div>
  )
}
