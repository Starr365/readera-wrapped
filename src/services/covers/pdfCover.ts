import { COVER_MAX_WIDTH } from '@/config/constants'
import { toSmallJpeg } from './imageUtil'

/**
 * Renders page 1 of a PDF as a cover. pdf.js is large, so it is loaded only when a PDF is scanned.
 * The chat-preview build (preview mode) leaves it out; the deployed build includes it.
 */
export async function extractPdfCover(file: Blob): Promise<string | null> {
  if (import.meta.env.MODE === 'preview') return null
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  try {
    const page = await doc.getPage(1)
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: COVER_MAX_WIDTH / base.width })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise
    return await toSmallJpeg(canvas)
  } finally {
    await doc.destroy()
  }
}
