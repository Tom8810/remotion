import { describe, expect, it } from 'vitest'

import { findElements, readFrames, readStaticFile, readText } from './jsx.ts'

const source = `
  const A = () => (
    <>
      <Audio name="声" src={staticFile('a/b.wav')} from={0.2 * fps} volume={(f) => (f > 3 ? 1 : 0)} />
      <Audio src={staticFile('c.wav')} />
      <Sequence from={90}><Child from={fps * 2 + 5} /></Sequence>
      {/* <Audio src={staticFile('comment.wav')} /> */}
    </>
  )
`

describe('findElements', () => {
  it('コメントの中は数えず、同じ名前の要素をすべて見つける', () => {
    expect(findElements(source, 'Audio')).toHaveLength(2)
    expect(findElements(source, 'Child')).toHaveLength(1)
  })

  it('文字列と staticFile() の中身を読む', () => {
    const [first, second] = findElements(source, 'Audio')

    expect(readText(first.attributes.name)).toBe('声')
    expect(readText(second.attributes.name)).toBeNull()
    expect(readStaticFile(first.attributes.src)).toBe('a/b.wav')
    expect(readStaticFile(first.attributes.name)).toBeNull()
  })
})

describe('要素の置かれ方', () => {
  it('外側の要素と、展開した属性の有無を返す', () => {
    const [child] = findElements(source, 'Child')
    const [sequence] = findElements(source, 'Sequence')
    const [spread] = findElements('<A {...props} />', 'A')

    expect(child.ancestors).toEqual(['Sequence'])
    expect(sequence.ancestors).toEqual([])
    expect(child.hasSpread).toBe(false)
    expect(spread.hasSpread).toBe(true)
  })
})

describe('readFrames', () => {
  it.each([
    ['90', 90],
    ['0.2 * fps', 6],
    ['fps * 2 + 5', 65],
    ['(1 + 2) * fps - 1', 89],
    ['-fps / 2', -15],
  ])('%s を計算する', (expression, expected) => {
    const [element] = findElements(`<A from={${expression}} />`, 'A')

    expect(readFrames(element.attributes.from, 30)).toBeCloseTo(expected)
  })

  it('計算できない式と、値のない属性は null にする', () => {
    const [element] = findElements('<A from={start} until />', 'A')

    expect(readFrames(element.attributes.from, 30)).toBeNull()
    expect(readFrames(element.attributes.until, 30)).toBeNull()
    expect(readFrames(undefined, 30)).toBeNull()
  })
})
