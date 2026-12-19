import { zipSync, strToU8 } from 'fflate'

/** Builds a synthetic ReadEra backup so tests never need personal data. */
export interface FakeDoc {
  sha: string; format?: string; title?: string; authors?: string; fileName?: string
  ratio?: number; page?: number; pages?: number; lastRead?: number; haveRead?: number; toRead?: number
  quotes?: { uri: string; body: string; page?: number; at?: number }[]
}
export function buildBackup(docs: FakeDoc[], opts: { date?: number; words?: { uri: string; word: string; doc: string; ctx: string; at?: number }[] } = {}): Uint8Array {
  const rows = docs.map((d) => ({
    uri: `sha-1:${d.sha}`,
    data: {
      doc_sha1: d.sha, doc_format: d.format ?? 'EPUB', doc_title: d.title ?? '', doc_authors: d.authors ?? '',
      doc_file_name_title: d.fileName ?? '', doc_last_read_time: d.lastRead ?? 0, doc_have_read_time: d.haveRead ?? 0, doc_to_read_time: d.toRead ?? 0,
      doc_position: JSON.stringify({ ratio: d.ratio ?? 0, page: d.page ?? 0, pagesCount: d.pages ?? 0 }),
    },
    citations: (d.quotes ?? []).map((q) => ({ note_uri: q.uri, note_body: q.body, note_page: q.page ?? 1, note_insert_time: q.at ?? 1 })),
    bookmarks: [],
  }))
  const words = (opts.words ?? []).map((w) => ({ uri: w.uri, data: { word_title: w.word, doc_uri: `sha-1:${w.doc}`, word_insert_time: w.at ?? 1 }, ctxs: [{ ctx_title: w.ctx }] }))
  return zipSync({
    'meta.json': strToU8(JSON.stringify({ date: opts.date ?? 1000, device: 'test' })),
    'docs_1.json': strToU8(JSON.stringify(rows)),
    'words.json': strToU8(JSON.stringify(words)),
  })
}
