import { describe, expect, it } from 'vitest'

import { findStaticFiles } from './static-files.ts'

describe('findStaticFiles', () => {
  it('staticFile に直接書かれたパスをすべて返す', () => {
    const source = `
      <Video src={staticFile('projects/Demo/clips/01.mp4')} />
      <Audio src={staticFile("/external/audio/bgm.mp3")} />
    `

    expect(findStaticFiles(source)).toEqual([
      'projects/Demo/clips/01.mp4',
      'external/audio/bgm.mp3',
    ])
  })

  it('実行時に組み立てるパスは対象にしない', () => {
    expect(findStaticFiles('staticFile(`external/${file}`)')).toEqual([])
  })
})
