import { describe, expect, it } from 'vitest'

import { readAttributes, readShapes } from './shapefile.ts'

const square = [
  [0, 0],
  [0, 1],
  [1, 1],
  [0, 0],
] as const

const buildShp = (): Buffer => {
  const header = Buffer.alloc(100)
  header.writeInt32BE(9994, 0)
  const content = Buffer.alloc(44 + 8 + square.length * 2 * 16)
  content.writeInt32LE(5, 0)
  content.writeInt32LE(2, 36)
  content.writeInt32LE(square.length * 2, 40)
  content.writeInt32LE(0, 44)
  content.writeInt32LE(square.length, 48)
  ;[...square, ...square.map(([x, y]) => [x + 5, y])].forEach(([x, y], i) => {
    content.writeDoubleLE(x, 52 + i * 16)
    content.writeDoubleLE(y, 60 + i * 16)
  })
  const record = Buffer.alloc(8)
  record.writeInt32BE(1, 0)
  record.writeInt32BE(content.length / 2, 4)
  return Buffer.concat([header, record, content])
}

const buildDbf = (): Buffer => {
  const header = Buffer.alloc(32 + 64 + 1)
  header.writeUInt32LE(1, 4)
  header.writeUInt16LE(header.length, 8)
  header.writeUInt16LE(1 + 3 + 6, 10)
  header.write('ADM0_A3', 32, 'latin1')
  header.writeUInt8(3, 48)
  header.write('NAME', 64, 'latin1')
  header.writeUInt8(6, 80)
  return Buffer.concat([header, Buffer.from(' JPNJapan ')])
}

describe('readShapes', () => {
  it('1 つの図形に入った複数の輪を分けて読む', () => {
    const shapes = readShapes(buildShp())
    expect(shapes).toHaveLength(1)
    expect(shapes[0]).toEqual([square, square.map(([x, y]) => [x + 5, y])])
  })

  it('形式が違えばエラーにする', () => {
    expect(() => readShapes(Buffer.alloc(120))).toThrow('.shp の形式')
  })
})

describe('readAttributes', () => {
  it('列の名前と値を読む', () => {
    expect(readAttributes(buildDbf())).toEqual([
      { ADM0_A3: 'JPN', NAME: 'Japan' },
    ])
  })
})
