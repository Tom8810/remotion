import { describe, expect, it } from 'vitest'

import { findAssetProblems } from './asset-check.ts'

const consistent = {
  referenced: ['library/video/desk.mp4'],
  catalog: [
    { file: 'library/video/desk.mp4', original: 'library/desk.mov' },
    { file: 'projects/Demo/clips/01.mp4', original: 'projects/Demo/rec.mp4' },
    { file: 'projects/Demo/clips/02.mp4', original: 'projects/Demo/rec.mp4' },
  ],
  scopes: ['library/', 'projects/Demo/'],
  publicFiles: [
    'library/video/desk.mp4',
    'projects/Demo/clips/01.mp4',
    'projects/Demo/clips/02.mp4',
  ],
  sourceFiles: ['library/desk.mov', 'projects/Demo/rec.mp4'],
}

describe('findAssetProblems', () => {
  it('過不足がなければ空を返す', () => {
    expect(findAssetProblems(consistent)).toEqual([])
  })

  it('参照とカタログの両方にある素材がなければ、1 回だけ報告する', () => {
    expect(
      findAssetProblems({
        ...consistent,
        publicFiles: consistent.publicFiles.slice(1),
      }),
    ).toEqual(['素材がない: public/library/video/desk.mp4'])
  })

  it('複数の素材が共有する原本がなければ、1 回だけ報告する', () => {
    expect(
      findAssetProblems({ ...consistent, sourceFiles: ['library/desk.mov'] }),
    ).toEqual(['原本がない: sources/projects/Demo/rec.mp4'])
  })

  it('範囲内のカタログにない素材を報告し、範囲外は無視する', () => {
    expect(
      findAssetProblems({
        ...consistent,
        publicFiles: [
          ...consistent.publicFiles,
          'projects/Demo/new.png',
          'projects/Archived/old.mp4',
        ],
      }),
    ).toEqual(['カタログに載っていない: public/projects/Demo/new.png'])
  })
  it('スクリプトで作ったファイルは、カタログになくても報告しない', () => {
    const file = 'projects/Demo/narration/A-1.wav'
    expect(
      findAssetProblems({
        ...consistent,
        generated: [file],
        publicFiles: [...consistent.publicFiles, file],
      }),
    ).toEqual([])
  })
})
