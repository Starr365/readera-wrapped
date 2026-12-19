export const formatDate = (t: number): string =>
  t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
export const toIsoDate = (t: number): string => new Date(t || Date.now()).toISOString().slice(0, 10)
export const fromIsoDate = (v: string): number => new Date(`${v}T12:00:00`).getTime()
export const percent = (ratio: number): number => Math.round(ratio * 100)
export const plural = (n: number, one: string, many = `${one}s`): string => (n === 1 ? one : many)
