import { describe, expect, it } from 'vitest'

import { fillPath, linePath, outlinePath } from './outline.ts'
import type { Ring } from './shapefile.ts'

const count = (path: string, command: string): number =>
  path.split(command).length - 1

const chukotka: Ring = [
  [-180, 65],
  [-180, 68],
  [-175, 67],
  [-180, 65],
]

describe('fillPath', () => {
  it('輪を閉じ、長い辺には点を足す', () => {
    const path = fillPath([
      [
        [-120, 49],
        [-100, 49],
        [-110, 40],
        [-120, 49],
      ],
    ])
    expect(path.startsWith('M')).toBe(true)
    expect(path.endsWith('Z')).toBe(true)
    expect(count(path, 'L')).toBeGreaterThan(70)
  })
})

describe('outlinePath', () => {
  it('日付変更線に沿う辺を引かない', () => {
    const closed = linePath([chukotka], () => true)
    expect(count(outlinePath([chukotka]), 'L')).toBeLessThan(count(closed, 'L'))
  })
})

describe('linePath', () => {
  it('途切れた辺は、別の線に分ける', () => {
    const square: Ring = [
      [0, 0],
      [0, 0.4],
      [0.4, 0.4],
      [0.4, 0],
      [0, 0],
    ]
    const vertical = linePath([square], ([from], [to]) => from === to)
    expect(count(vertical, 'M')).toBe(2)
  })
})
