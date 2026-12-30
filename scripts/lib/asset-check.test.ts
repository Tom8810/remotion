import { describe, expect, it } from 'vitest'

import { findAssetProblems } from './asset-check.ts'

const consistent = {
  required: ['Promo/clips/01.mp4'],
  catalogued: ['external/video/desk.mp4'],
  originals: ['desk.mov'],
  publicFiles: ['Promo/clips/01.mp4', 'external/video/desk.mp4'],
  originalFiles: ['desk.mov'],
}

describe('findAssetProblems', () => {
  it('過不足がなければ空を返す', () => {
    expect(findAssetProblems(consistent)).toEqual([])
  })

  it('参照先のクリップとカタログの素材がなければ報告する', () => {
    expect(findAssetProblems({ ...consistent, publicFiles: [] })).toEqual([
      '素材がない: public/Promo/clips/01.mp4',
      '素材がない: public/external/video/desk.mp4',
    ])
  })

  it('原本がなければ報告する', () => {
    expect(findAssetProblems({ ...consistent, originalFiles: [] })).toEqual([
      '原本がない: sources/external/desk.mov',
    ])
  })

  it('カタログに載っていない素材と原本を報告する', () => {
    expect(
      findAssetProblems({ ...consistent, catalogued: [], originals: [] }),
    ).toEqual([
      'カタログに載っていない: public/external/video/desk.mp4',
      'カタログに載っていない原本: sources/external/desk.mov',
    ])
  })

  it('外部素材以外の余分なファイルは報告しない', () => {
    expect(
      findAssetProblems({
        ...consistent,
        publicFiles: [...consistent.publicFiles, 'Promo/clips/unused.mp4'],
      }),
    ).toEqual([])
  })
})
