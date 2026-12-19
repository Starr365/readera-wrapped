import { unzipSync } from 'fflate'
import { toSmallJpeg } from './imageUtil'

const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' }
const dirOf = (path: string) => (path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '')

/** Finds the cover image declared in an EPUB's package file and returns it as a small JPEG. */
export async function extractEpubCover(file: Blob): Promise<string | null> {
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()))
  const read = (p: string) => (files[p] ? new TextDecoder().decode(files[p]) : null)
  const container = read('META-INF/container.xml')
  const opfPath = container && new DOMParser().parseFromString(container, 'application/xml').querySelector('rootfile')?.getAttribute('full-path')
  if (!opfPath) return null
  const opfText = read(opfPath)
  if (!opfText) return null
  const opf = new DOMParser().parseFromString(opfText, 'application/xml')
  const items = [...opf.querySelectorAll('manifest > item')]

  const coverId = opf.querySelector('metadata meta[name="cover"]')?.getAttribute('content')
  const item =
    items.find((i) => (i.getAttribute('properties') ?? '').split(' ').includes('cover-image')) ??
    items.find((i) => i.getAttribute('id') === coverId) ??
    items.find((i) => /cover/i.test(`${i.getAttribute('id')} ${i.getAttribute('href')}`) && (i.getAttribute('media-type') ?? '').startsWith('image/'))
  const href = item?.getAttribute('href')
  if (!href) return null

  const path = decodeURIComponent(dirOf(opfPath) + href).replace(/[^/]+\/\.\.\//g, '')
  const bytes = files[path]
  if (!bytes) return null
  const ext = path.split('.').pop()?.toLowerCase() ?? 'jpg'
  return toSmallJpeg(new Blob([bytes.slice().buffer], { type: item?.getAttribute('media-type') ?? MIME[ext] ?? 'image/jpeg' }))
}
