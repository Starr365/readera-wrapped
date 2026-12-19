import { describe, expect, it } from 'vitest'
import { cleanName } from '@/domain'

describe('cleanName', () => {
  it('removes the OceanofPDF watermark and splits author from file names', () => {
    expect(cleanName('_OceanofPDF.com_Next_Of_Kin_-_Hannah_Bonam-Young')).toEqual({ title: 'Next Of Kin', author: 'Hannah Bonam-Young' })
  })
  it('keeps apostrophes in normal titles', () => {
    expect(cleanName('The Bishop_s Prodigal Daughter').title).toBe('The Bishop’s Prodigal Daughter')
  })
  it('strips extensions and leaves clean titles alone', () => {
    expect(cleanName('Walden.pdf').title).toBe('Walden')
    expect(cleanName('A plain title').title).toBe('A plain title')
  })
})
