/** Cleaning of file-derived names. Pure string logic. */
const WATERMARK = /_?OceanofPDF[._]?com_?/gi
const EXTENSION = /\.(pdf|epub|docx?|txt|rtf|md)$/i

export interface CleanName {
  title: string
  author: string
}

/** Turns "_OceanofPDF.com_Next_Of_Kin_-_Hannah_Bonam-Young" into title and author. */
export function cleanName(raw: string): CleanName {
  let s = (raw ?? '').replace(WATERMARK, ' ').replace(EXTENSION, '').trim()
  let author = ''
  const parts = s.split(/_-_| - /)
  if (parts.length >= 2 && s.includes('_')) {
    author = (parts.pop() ?? '').replace(/_/g, ' ').replace(/^by /i, '').trim()
    s = parts.join(' - ')
  }
  s = s.replace(/_/g, s.includes(' ') ? '’' : ' ').replace(/\s+/g, ' ').trim()
  return { title: s, author }
}
