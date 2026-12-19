import type { ReactNode } from 'react'
import type { Book, CoverRecord, Status } from '@/domain'
import { Cover } from './Cover'

interface Props {
  book: Book
  cover?: CoverRecord
  onClick?: () => void
  children?: ReactNode
  status?: Status
}
export function BookCard({ book, cover, onClick, children }: Props) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-4 rounded-2xl bg-surface p-3 text-left shadow-card transition-transform active:scale-[0.99]">
      <Cover book={book} cover={cover} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[17px] font-bold leading-snug text-ink">{book.title}</p>
        <p className="truncate text-sm text-ink-muted">{book.author || 'Unknown author'}</p>
        {children}
      </div>
    </button>
  )
}
