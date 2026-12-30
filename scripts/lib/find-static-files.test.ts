import { describe, expect, it } from 'vitest'

import { findStaticFiles } from './jsx.ts'

describe('findStaticFiles', () => {
  it('引用符の種類、改行、末尾のカンマ、先頭の / に関係なく見つける', () => {
    const source = `
      <Video src={staticFile('projects/Demo/clips/01.mp4')} />
      const b = staticFile("library/image/a.png")
      const c = staticFile(
        '/library/audio/c.mp3',
      )
      const d = staticFile(\`library/audio/d.mp3\`)
    `

    expect(findStaticFiles(`<>${source.split('const b')[0]}</>`)).toEqual([
      'projects/Demo/clips/01.mp4',
    ])
    expect(findStaticFiles(`const b${source.split('const b')[1]}`)).toEqual([
      'library/image/a.png',
      'library/audio/c.mp3',
      'library/audio/d.mp3',
    ])
  })

  it('コメントと、文字列でない引数は数えない', () => {
    expect(
      findStaticFiles(`// staticFile('old.mp3')\nconst a = staticFile(name)`),
    ).toEqual([])
  })
})
