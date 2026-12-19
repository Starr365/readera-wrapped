import type { Status } from '@/domain'

const STYLES: Record<Status, string> = {
  Reading: 'bg-status-reading text-status-reading-fg',
  Finished: 'bg-status-finished text-status-finished-fg',
  'Want to read': 'bg-status-want text-status-want-fg',
  Dropped: 'bg-status-dropped text-status-dropped-fg',
  'Just opened': 'bg-status-opened text-status-opened-fg',
}
export const StatusPill = ({ status, extra }: { status: Status; extra?: string }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${STYLES[status]}`}>{extra ? `${status} ${extra}` : status}</span>
)
