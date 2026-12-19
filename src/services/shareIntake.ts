/**
 * Receives a backup shared into the installed app from ReadEra's Share menu.
 * The service worker (public/sw.js) stores the shared file in a cache and redirects
 * here with ?shared=1. This module takes the file out again.
 */
const CACHE = 'rt-share'
const KEY = new URL('shared-backup', location.href.split('?')[0]).href

export const hasSharedFlag = (): boolean => new URLSearchParams(location.search).get('shared') === '1'

export async function takeSharedBackup(): Promise<File | null> {
  if (!('caches' in window)) return null
  const cache = await caches.open(CACHE)
  const res = await cache.match(KEY)
  if (!res) return null
  const blob = await res.blob()
  await cache.delete(KEY)
  history.replaceState(null, '', location.pathname)
  return new File([blob], res.headers.get('x-file-name') ?? 'shared.bak')
}
