import { Cover } from '../../components/Cover'
import type { SlideDef } from '../types'
import { Kicker, delay } from '../parts'

export const coverWall: SlideDef = {
  id: 'cover-wall', bg: 'from-wrap-12-a to-wrap-12-b', tone: 'dark', available: ({ stats }) => stats.finished.length > 0,
  render: ({ stats, covers }) => (
    <>
      <Kicker>Everything you finished</Kicker>
      <div className="mt-5 grid grid-cols-4 justify-items-center gap-3">
        {stats.finished.slice(0, 12).map(({ book }, i) => (
          <div key={book.id} className="animate-pop" style={delay(0.1 + i * 0.07)}><Cover book={book} cover={covers[book.id]} size="lg" /></div>
        ))}
      </div>
      {stats.finished.length > 12 && <p className="mt-4 text-center">and {stats.finished.length - 12} more</p>}
    </>
  ),
}
