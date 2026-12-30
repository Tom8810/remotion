import { random } from 'remotion'
import {
  CanvasTexture,
  ClampToEdgeWrapping,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'

type Draw = (context: CanvasRenderingContext2D, size: number) => void

const createTexture = (
  size: number,
  repeat: readonly [number, number],
  draw: Draw,
): CanvasTexture => {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext('2d')
  if (!context) throw new Error('テクスチャ用の 2D canvas を作れませんでした')
  draw(context, size)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(...repeat)
  texture.anisotropy = 8
  return texture
}

/**
 * 一度描いた模様を使い回す。カットごとに描き直すと、Studio の再生が
 * カットの頭で引っかかるため。種類は限られているので破棄しない。
 */
const cache = new Map<string, CanvasTexture>()

const cached = (key: string, create: () => CanvasTexture): CanvasTexture => {
  const found = cache.get(key)
  if (found) return found
  const texture = create()
  cache.set(key, texture)
  return texture
}

/** 粒の位置は seed で決める。毎フレーム同じ絵にするため Math.random は使わない。 */
const drawGrain = (
  context: CanvasRenderingContext2D,
  size: number,
  seed: string,
  count: number,
  colors: readonly string[],
): void => {
  Array.from({ length: count }, (_, i) => i).forEach((i) => {
    context.fillStyle =
      colors[Math.floor(random(`${seed}-c${i}`) * colors.length)]
    const grain = 1 + random(`${seed}-s${i}`) * 2.5
    context.fillRect(
      random(`${seed}-x${i}`) * size,
      random(`${seed}-y${i}`) * size,
      grain,
      grain,
    )
  })
}

/** UV がワールド座標のままの面（ExtrudeGeometry）に貼るので、repeat は細かさになる。 */
const createAsphaltTexture = (): CanvasTexture =>
  createTexture(512, [0.09, 0.09], (context, size) => {
    context.fillStyle = '#646b75'
    context.fillRect(0, 0, size, size)
    drawGrain(context, size, 'asphalt', 9000, [
      '#525964',
      '#5a616c',
      '#6f7681',
      '#7d848e',
    ])
  })

const createConcreteTexture = (): CanvasTexture =>
  createTexture(512, [3, 5], (context, size) => {
    context.fillStyle = '#8b94a0'
    context.fillRect(0, 0, size, size)
    drawGrain(context, size, 'concrete', 3500, ['#828b97', '#949da8', '#7b8490'])
    // 継ぎ目
    context.fillStyle = '#4c5665'
    context.fillRect(0, 0, size, 9)
    context.fillStyle = '#a9b1bb'
    context.fillRect(0, 9, size, 5)
  })

const createWindowTexture = (
  seed: string,
  repeat: readonly [number, number],
  wall: string,
): CanvasTexture =>
  createTexture(256, repeat, (context, size) => {
    context.fillStyle = wall
    context.fillRect(0, 0, size, size)
    const cell = size / 4
    Array.from({ length: 16 }, (_, i) => i).forEach((i) => {
      context.fillStyle = ['#6f9cc4', '#86b0d3', '#5d8ab4'][
        Math.floor(random(`${seed}-${i}`) * 3)
      ]
      context.fillRect(
        (i % 4) * cell + 9,
        Math.floor(i / 4) * cell + 12,
        cell - 18,
        cell - 24,
      )
    })
  })

/** 球の内側に貼る空。下が地平線、上が天頂。 */
const createSkyTexture = (): CanvasTexture => {
  const texture = createTexture(1024, [1, 1], (context, size) => {
    const sky = context.createLinearGradient(0, 0, 0, size)
    sky.addColorStop(0, '#3f8fd8')
    sky.addColorStop(0.32, '#7db9e8')
    sky.addColorStop(0.5, '#dcebf5')
    sky.addColorStop(1, '#dcebf5')
    context.fillStyle = sky
    context.fillRect(0, 0, size, size)

    Array.from({ length: 70 }, (_, i) => i).forEach((i) => {
      const x = random(`cloud-x${i}`) * size
      const y = (0.12 + random(`cloud-y${i}`) * 0.32) * size
      const radius = 25 + random(`cloud-r${i}`) * 60
      const cloud = context.createRadialGradient(x, y, 0, x, y, radius)
      cloud.addColorStop(0, 'rgba(255,255,255,0.5)')
      cloud.addColorStop(1, 'rgba(255,255,255,0)')
      context.fillStyle = cloud
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    })
  })
  // 繰り返すと、天頂に地平線の色がにじんで白い点になる。
  texture.wrapT = ClampToEdgeWrapping
  return texture
}

/** 説明用の床。薄い方眼が入る。 */
const createFloorTexture = (): CanvasTexture =>
  createTexture(256, [24, 24], (context, size) => {
    context.fillStyle = '#1e4a70'
    context.fillRect(0, 0, size, size)
    context.strokeStyle = 'rgba(150,195,230,0.38)'
    context.lineWidth = 3
    context.strokeRect(0, 0, size, size)
  })

export const getAsphaltTexture = (): CanvasTexture =>
  cached('asphalt', createAsphaltTexture)

export const getConcreteTexture = (): CanvasTexture =>
  cached('concrete', createConcreteTexture)

export const getSkyTexture = (): CanvasTexture =>
  cached('sky', createSkyTexture)

export const getFloorTexture = (): CanvasTexture =>
  cached('floor', createFloorTexture)

export const getWindowTexture = (
  seed: string,
  repeat: readonly [number, number],
  wall: string,
): CanvasTexture =>
  cached(`window-${seed}-${repeat.join('x')}-${wall}`, () =>
    createWindowTexture(seed, repeat, wall),
  )
