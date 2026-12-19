import { MAX_HASH_BYTES } from '@/config/constants'
import { matchByChecksum, matchByName, type Book, type CoverRecord } from '@/domain'
import { extractEpubCover } from './epubCover'
import { extractPdfCover } from './pdfCover'

export interface ScanReport {
  scanned: number
  matched: number
  matchedByChecksum: number
  covers: number
  unmatched: string[]
}

async function sha1(file: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-1', await file.arrayBuffer())
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Matches picked book files to tracked books (by file name, then by checksum)
 * and extracts a cover from each match. Calls onCover as each cover is ready.
 */
export async function scanLocalFiles(files: File[], books: Book[], onCover: (c: CoverRecord) => Promise<void>): Promise<ScanReport> {
  const report: ScanReport = { scanned: files.length, matched: 0, matchedByChecksum: 0, covers: 0, unmatched: [] }
  for (const file of files) {
    let book = matchByName(file.name, books)
    if (!book && file.size <= MAX_HASH_BYTES) {
      try {
        book = matchByChecksum(await sha1(file), books)
        if (book) report.matchedByChecksum++
      } catch { /* hashing unavailable */ }
    }
    if (!book) { report.unmatched.push(file.name); continue }
    report.matched++
    try {
      const ext = file.name.split('.').pop()?.toLowerCase()
      const dataUrl = ext === 'epub' ? await extractEpubCover(file) : ext === 'pdf' ? await extractPdfCover(file) : null
      if (dataUrl) {
        await onCover({ bookId: book.id, source: 'local', dataUrl, checkedAt: Date.now() })
        report.covers++
      }
    } catch { /* one bad file must not stop the scan */ }
  }
  return report
}
