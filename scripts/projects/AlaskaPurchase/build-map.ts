/**
 * Natural Earth の原本から、AlaskaPurchase の地図を作る。
 *   国の形   -> src/compositions/AlaskaPurchase/map/shapes.json（作り直すと上書き）
 *   山の陰影 -> public/projects/AlaskaPurchase/image/relief.jpg（あれば作らない）
 *
 * 使い方: node scripts/projects/AlaskaPurchase/build-map.ts
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import {
  type LonLat,
  project,
  unproject,
} from '../../../src/compositions/AlaskaPurchase/map/projection.ts'
import {
  RELIEF_KM_PER_PIXEL,
  RELIEF_SIZE,
} from '../../../src/compositions/AlaskaPurchase/map/relief.ts'
import { run, runMain } from '../../lib/run.ts'
import { fillPath, linePath, outlinePath } from './outline.ts'
import { readAttributes, readShapes, type Ring } from './shapefile.ts'

const ROOT = join(import.meta.dirname, '../../..')
const SOURCES = 'sources/projects/AlaskaPurchase'
const COUNTRIES = `${SOURCES}/ne_50m_admin_0_countries.zip`
const SHADED_RELIEF = `${SOURCES}/SR_50M.zip`
const SHAPES = 'src/compositions/AlaskaPurchase/map/shapes.json'
const RELIEF = 'public/projects/AlaskaPurchase/image/relief.jpg'
const WORK = 'work/AlaskaPurchase'

const JAPAN_CENTER: LonLat = [137, 38]
/** 地図の中心から、カメラに映る端までの距離（km）。 */
const VISIBLE_RADIUS = 6800
const RELIEF_WIDTH = 10800
const RELIEF_HEIGHT = 5400
/** 重ねても色が変わらない明るさ。平らな場所と海をこの値にする。 */
const NEUTRAL = 128
const RELIEF_GAIN = 1.5

const unzip = (archive: string, file: string): Buffer => {
  if (!existsSync(join(ROOT, archive))) {
    throw new Error(
      `原本がありません: ${archive}\nsrc/compositions/AlaskaPurchase/CLAUDE.md の取得元から保存してください。`,
    )
  }
  return run(ROOT, 'unzip', ['-p', archive, file]).stdout
}

const middle = (ring: Ring): LonLat => {
  const mean = (axis: 0 | 1): number =>
    ring.reduce((sum, point) => sum + point[axis], 0) / ring.length
  return [mean(0), mean(1)]
}

const within =
  (west: number, east: number, south: number, north: number) =>
  (ring: Ring): boolean => {
    const [lon, lat] = middle(ring)
    return lon > west && lon < east && lat > south && lat < north
  }

const isAlaska = (ring: Ring): boolean =>
  within(-180, -129, 51, 72)(ring) || within(170, 180, 51, 54)(ring)
/** カメラが映す範囲にあるか。遠い国を省いて、ファイルを小さくする。 */
const isNearby = (ring: Ring): boolean =>
  ring.some((place) => Math.hypot(...project(place)) < VISIBLE_RADIUS)
const isHawaii = within(-179, -150, 15, 30)
/** 択捉島から南。1855 年からの国境は択捉島の北で、国土地理院の面積にも入る。 */
const isSouthernKurils = within(145.3, 149.2, 43.2, 45.7)

const buildShapes = (): Record<string, unknown> => {
  const shapes = readShapes(unzip(COUNTRIES, 'ne_50m_admin_0_countries.shp'))
  const rows = readAttributes(
    unzip(COUNTRIES, 'ne_50m_admin_0_countries.dbf'),
  )
  const countries = rows.map(({ ADM0_A3 }, i) => ({
    code: ADM0_A3,
    rings: shapes[i],
  }))
  const ringsOf = (code: string): readonly Ring[] => {
    const country = countries.find((candidate) => candidate.code === code)
    if (!country) throw new Error(`国が見つかりません: ${code}`)
    return country.rings
  }

  const usa = ringsOf('USA')
  const alaska = usa.filter(isAlaska)
  const canada = ringsOf('CAN')
  const kurils = ringsOf('RUS').filter(isSouthernKurils)
  const japan = [...ringsOf('JPN'), ...kurils]
  const canadian = new Set(canada.flat().map(String))
  const territory = (rings: readonly Ring[], center?: LonLat) => ({
    fill: fillPath(rings, center),
    outline: outlinePath(rings, center),
  })

  return {
    alaska: territory(alaska),
    america: territory(
      usa.filter((ring) => !isAlaska(ring) && !isHawaii(ring)),
    ),
    hawaii: territory(usa.filter(isHawaii)),
    canada: territory(canada),
    russia: territory(ringsOf('RUS').filter((ring) => !isSouthernKurils(ring))),
    other: territory([
      ...countries
        .filter(({ code }) => !['USA', 'CAN', 'RUS', 'ATA'].includes(code))
        .flatMap(({ rings }) => rings)
        .filter(isNearby),
      ...kurils,
    ]),
    /** アラスカとカナダの国境。 */
    frontier: linePath(
      alaska,
      (from, to) => canadian.has(String(from)) && canadian.has(String(to)),
    ),
    /** 日本を中心にした図法。縮尺はほかと同じ。 */
    japan: territory(japan, JAPAN_CENTER),
  }
}

/** いちばん多い明るさ。海と平地がこの値になっている。 */
const findFlat = (pixels: Buffer): number => {
  const counts = new Uint32Array(256)
  for (const value of pixels) counts[value] += 1
  return counts.indexOf(Math.max(...counts))
}

const sample = (pixels: Buffer, [lon, lat]: LonLat): number => {
  const x = ((lon + 180) / 360) * RELIEF_WIDTH - 0.5
  const y = Math.min(
    Math.max(((90 - lat) / 180) * RELIEF_HEIGHT - 0.5, 0),
    RELIEF_HEIGHT - 1.001,
  )
  const left = Math.floor(x)
  const top = Math.floor(y)
  const at = (column: number, row: number): number =>
    pixels[
      row * RELIEF_WIDTH + ((column + RELIEF_WIDTH) % RELIEF_WIDTH)
    ]
  const mix = (a: number, b: number, t: number): number => a + (b - a) * t
  return mix(
    mix(at(left, top), at(left + 1, top), x - left),
    mix(at(left, top + 1), at(left + 1, top + 1), x - left),
    y - top,
  )
}

const buildRelief = (): void => {
  const work = join(ROOT, WORK)
  mkdirSync(work, { recursive: true })
  writeFileSync(join(work, 'relief.tif'), unzip(SHADED_RELIEF, 'SR_50M.tif'))
  const pixels = run(ROOT, 'ffmpeg', [
    ...['-v', 'error', '-i', `${WORK}/relief.tif`],
    ...['-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
  ]).stdout
  if (pixels.length !== RELIEF_WIDTH * RELIEF_HEIGHT) {
    throw new Error(`陰影の画像の大きさが想定と違います: ${pixels.length}`)
  }

  const flat = findFlat(pixels)
  const half = RELIEF_SIZE / 2
  const projected = Buffer.alloc(RELIEF_SIZE * RELIEF_SIZE)
  for (let row = 0; row < RELIEF_SIZE; row += 1) {
    for (let column = 0; column < RELIEF_SIZE; column += 1) {
      const place = unproject([
        (column + 0.5 - half) * RELIEF_KM_PER_PIXEL,
        (row + 0.5 - half) * RELIEF_KM_PER_PIXEL,
      ])
      const value = NEUTRAL + (sample(pixels, place) - flat) * RELIEF_GAIN
      projected[row * RELIEF_SIZE + column] = Math.min(
        255,
        Math.max(0, Math.round(value)),
      )
    }
  }
  writeFileSync(join(work, 'relief.gray'), projected)
  mkdirSync(dirname(join(ROOT, RELIEF)), { recursive: true })
  run(ROOT, 'ffmpeg', [
    ...['-v', 'error', '-n', '-f', 'rawvideo', '-pix_fmt', 'gray'],
    ...['-s', `${RELIEF_SIZE}x${RELIEF_SIZE}`, '-i', `${WORK}/relief.gray`],
    ...['-q:v', '3', RELIEF],
  ])
  process.stdout.write(`作成: ${RELIEF}（平地の明るさ ${flat}）\n`)
}

await runMain(async () => {
  writeFileSync(join(ROOT, SHAPES), `${JSON.stringify(buildShapes())}\n`)
  process.stdout.write(`作成: ${SHAPES}\n`)
  if (existsSync(join(ROOT, RELIEF))) {
    process.stdout.write(`すでにあるので作りません: ${RELIEF}\n`)
    return
  }
  buildRelief()
})
