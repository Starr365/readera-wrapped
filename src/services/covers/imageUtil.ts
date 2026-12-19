import { COVER_JPEG_QUALITY, COVER_MAX_WIDTH } from '@/config/constants'

/** Shrinks any image source to a small JPEG data URL so covers stay light in storage. */
export async function toSmallJpeg(source: Blob | HTMLCanvasElement): Promise<string> {
  const bitmap = source instanceof Blob ? await createImageBitmap(source) : null
  const w = bitmap ? bitmap.width : (source as HTMLCanvasElement).width
  const h = bitmap ? bitmap.height : (source as HTMLCanvasElement).height
  const scale = Math.min(1, COVER_MAX_WIDTH / w)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  ctx.drawImage(bitmap ?? (source as HTMLCanvasElement), 0, 0, canvas.width, canvas.height)
  bitmap?.close()
  return canvas.toDataURL('image/jpeg', COVER_JPEG_QUALITY)
}
