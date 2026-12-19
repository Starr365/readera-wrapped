import { useMemo } from 'react'
import { bookStatus, readsByBook, reviewInbox, type Book, type Read, type Status } from '@/domain'
import { useStore } from './store'

/** Derived views of the library, recomputed only when the library changes. */
export function useLibraryView() {
  const lib = useStore((s) => s.lib)
  return useMemo(() => {
    const reads = readsByBook(lib)
    const readsOf = (b: Book): Read[] => reads.get(b.id) ?? []
    const statusOf = (b: Book): Status => bookStatus(b, readsOf(b))
    const visible = lib.books.filter((b) => !b.hidden)
    return { lib, visible, readsOf, statusOf, review: reviewInbox(lib) }
  }, [lib])
}
