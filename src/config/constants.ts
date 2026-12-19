/** App-wide constants. No logic here. */
export const TRACKED_FORMATS = ['PDF', 'EPUB'] as const
export const FINISHED_RATIO = 0.97
export const DAY_MS = 86_400_000
export const WRAPPED_SLIDE_MS = 6500
export const COVER_MAX_WIDTH = 240
export const COVER_JPEG_QUALITY = 0.82
export const MAX_HASH_BYTES = 80 * 1024 * 1024
export const LIST_PAGE_SIZE = 80
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const
