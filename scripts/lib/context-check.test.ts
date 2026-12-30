import { describe, expect, it } from 'vitest'

import { findLeakedIds } from './context-check.ts'

describe('findLeakedIds', () => {
  it('動画 ID がなければ空を返す', () => {
    const files = [{ path: 'CLAUDE.md', content: '共通のルール' }]

    expect(findLeakedIds(files, ['SpringSale'])).toEqual([])
  })

  it('本文の動画 ID を、大文字と小文字を区別せずに見つける', () => {
    const files = [{ path: 'CLAUDE.md', content: 'springsale の色を使う' }]

    expect(findLeakedIds(files, ['SpringSale', 'Other'])).toEqual([
      'CLAUDE.md に動画固有の名前がある: SpringSale',
    ])
  })

  it('ファイル名の動画 ID も見つける', () => {
    const files = [{ path: 'src/theme/springSale.ts', content: '' }]

    expect(findLeakedIds(files, ['SpringSale'])).toHaveLength(1)
  })
})
