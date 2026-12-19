export type ThemeMode = 'system' | 'light' | 'dark'
const KEY = 'rt-theme'

export const getTheme = (): ThemeMode => (localStorage.getItem(KEY) as ThemeMode | null) ?? 'system'
export function applyTheme(mode: ThemeMode): void {
  localStorage.setItem(KEY, mode)
  const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}
