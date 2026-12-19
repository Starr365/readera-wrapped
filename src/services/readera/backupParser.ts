import { unzipSync } from 'fflate'
import type { Note, ParsedBackup, ParsedDoc, Word } from '@/domain'

/**
 * Reads a ReadEra backup (.bak is a zip) into the neutral ParsedBackup shape.
 * Tolerant by design: unknown or missing fields fall back to empty values,
 * because ReadEra has already changed this format once (library.json -> docs_N.json).
 */
type Json = Record<string, unknown>
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v as Json[]) : [])
const obj = (v: unknown): Json => (v && typeof v === 'object' ? (v as Json) : {})

export class BackupFormatError extends Error {}

export function parseBackup(bytes: Uint8Array): ParsedBackup {
  let files: Record<string, Uint8Array>
  try { files = unzipSync(bytes) } catch { throw new BackupFormatError('This file is not a ReadEra backup (it is not a zip archive).') }
  const text = (name: string) => new TextDecoder().decode(files[name])
  const names = Object.keys(files)
  const docFiles = names
    .filter((n) => /(^|\/)docs_\d+\.json$/.test(n))
    .sort((a, b) => Number(a.match(/(\d+)\.json$/)?.[1]) - Number(b.match(/(\d+)\.json$/)?.[1]))

  let raw: Json[] = []
  if (docFiles.length) docFiles.forEach((n) => { raw = raw.concat(arr(JSON.parse(text(n)))) })
  else if (files['library.json']) {
    const lib = JSON.parse(text('library.json')) as unknown
    raw = Array.isArray(lib) ? (lib as Json[]) : arr(obj(lib).docs)
  } else throw new BackupFormatError('No library data found. This does not look like a ReadEra backup.')

  const meta = files['meta.json'] ? obj(JSON.parse(text('meta.json'))) : {}
  const words = files['words.json'] ? arr(JSON.parse(text('words.json'))) : []
  return {
    backupDate: num(meta.date),
    device: str(meta.device),
    docs: raw.map(toDoc).filter((d): d is ParsedDoc => d !== null),
    words: words.map(toWord).filter((w): w is Word => w !== null),
  }
}

function toDoc(x: Json): ParsedDoc | null {
  const d = obj(x.data)
  const id = str(d.doc_sha1) || str(x.uri).replace('sha-1:', '')
  if (!id) return null
  let position: Json = {}
  try { position = obj(JSON.parse(str(d.doc_position))) } catch { /* position stays empty */ }
  const notes = (list: unknown): Note[] =>
    arr(list).map((c) => ({
      id: str(c.note_uri), bookId: id, text: str(c.note_body), page: num(c.note_page), savedAt: num(c.note_insert_time),
    })).filter((n) => n.id)
  return {
    id, format: str(d.doc_format),
    title: str(d.user_title) || str(d.doc_title),
    author: str(d.user_authors) || str(d.doc_authors),
    fileName: str(d.doc_file_name_title),
    ratio: Math.max(0, num(position.ratio)), page: num(position.page), pages: num(position.pagesCount),
    lastOpenedAt: num(d.doc_last_read_time), haveReadAt: num(d.doc_have_read_time), toReadAt: num(d.doc_to_read_time),
    quotes: notes(x.citations), bookmarks: notes(x.bookmarks),
  }
}

function toWord(x: Json): Word | null {
  const d = obj(x.data)
  const id = str(x.uri)
  const word = str(d.word_title)
  if (!id || !word) return null
  return {
    id, word, context: str(obj(arr(x.ctxs)[0]).ctx_title),
    bookId: str(d.doc_uri).replace('sha-1:', ''), savedAt: num(d.word_insert_time),
  }
}
