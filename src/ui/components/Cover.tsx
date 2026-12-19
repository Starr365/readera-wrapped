import { useState } from 'react'
import type { Book, CoverRecord } from '@/domain'

const TONES = [
  'from-cover-1-a to-cover-1-b', 'from-cover-2-a to-cover-2-b', 'from-cover-3-a to-cover-3-b',
  'from-cover-4-a to-cover-4-b', 'from-cover-5-a to-cover-5-b', 'from-cover-6-a to-cover-6-b',
]
const SIZES = { sm: 'h-[66px] w-11 text-[7px]', md: 'h-[88px] w-[58px] text-[8px]', lg: 'h-[132px] w-[88px] text-[10px]' }
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)

interface CoverProps {
  book: Book
  cover?: CoverRecord
  size?: keyof typeof SIZES
  className?: string
}

/** A real cover when one exists, otherwise a generated one. A broken image falls back silently. */
export function Cover({ book, cover, size = 'md', className = '' }: CoverProps) {
  const [failed, setFailed] = useState(false)
  const src = !failed && cover && cover.source !== 'none' ? cover.dataUrl ?? cover.url : undefined
  return (
    <div className={`relative flex shrink-0 items-end overflow-hidden rounded-r-md rounded-l-[3px] bg-linear-to-br p-1.5 font-display font-bold leading-tight text-wrap-on-dark shadow-card ${TONES[hash(book.id) % TONES.length]} ${SIZES[size]} ${className}`}>
      <span aria-hidden className="absolute -right-1 -top-3 text-[3.5em] font-bold leading-none opacity-15">{book.title.charAt(0)}</span>
      <span className="relative line-clamp-4">{book.title}</span>
      {src && <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />}
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-black/25" />
    </div>
  )
}
