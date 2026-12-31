import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion'

import { cameraAlong, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE } from '../map/colors'
import { type LonLat, project } from '../map/projection'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Newspaper } from '../props/Newspaper'
import { Headline } from '../text/Headline'

/** 光の位置。最初の 1 つが、金の見つかったノーム。ほかは広がりを見せるための絵。 */
const GOLD: readonly LonLat[] = [
  [-165.4, 64.5],
  [-163.2, 65.3],
  [-161.2, 64.9],
  [-162.2, 66.6],
  [-159.0, 63.4],
  [-158.0, 66.2],
  [-161.5, 61.8],
  [-156.0, 64.6],
  [-154.4, 62.4],
  [-157.2, 60.6],
  [-155.0, 67.6],
  [-152.4, 65.6],
  [-151.0, 63.4],
  [-149.6, 67.2],
  [-148.6, 64.9],
  [-149.0, 61.8],
  [-145.8, 66.2],
  [-145.2, 63.6],
  [-142.8, 64.8],
  [-143.6, 61.9],
]

const distanceFromNome = (place: LonLat): number => {
  const [x, y] = project(place)
  const [nomeX, nomeY] = project(GOLD[0])
  return Math.hypot(x - nomeX, y - nomeY)
}

/** D-2: 紙がどき、西の海岸のノームから金色の光が広がる。 */
export const CutD2: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: { ...VIEWS.comparison, width: 3900 } },
    { at: 30, view: { ...VIEWS.alaskaGold, width: 2850 } },
    { at: 75, view: VIEWS.alaskaGold },
  ])

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        dim={interpolate(frame, [0, 16], [0.72, 0.4], clamp)}
        territories={[
          {
            shape: 'alaska',
            color: AMERICA_BLUE,
            opacity: interpolate(frame, [0, 12], [0.45, 1], clamp),
            glow: interpolate(frame, [30, 56], [0, 0.7], clamp),
          },
        ]}
      />
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute' }}
      >
        <radialGradient id="gold">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.14" stopColor="#ffd95a" />
          <stop offset="0.34" stopColor="#f6b01e" stopOpacity={0.85} />
          <stop offset="1" stopColor="#f0a010" stopOpacity={0} />
        </radialGradient>
        {GOLD.map((place, i) => {
          const [x, y] = toScreen(camera, place)
          const start = 16 + distanceFromNome(place) / 55
          const size = i === 0 ? 120 : 52 + random(`gold-${i}`) * 38
          const twinkle = 1 + 0.12 * Math.sin(frame * 0.5 + i * 1.7)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={
                interpolate(
                  frame,
                  [start, start + 5, start + 12],
                  [0, 1.35, 1],
                  clamp,
                ) *
                size *
                twinkle
              }
              fill="url(#gold)"
            />
          )
        })}
      </svg>
      <Newspaper
        headline={1}
        style={{
          rotate: '-2deg',
          translate: interpolate(frame, [0, 13], ['0px 0px', '-1200px 80px'], {
            ...clamp,
            easing: Easing.in(Easing.cubic),
          }),
        }}
      >
        スワードの愚行
      </Newspaper>
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [4, 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {'約30年後、\n金が見つかる'}
      </Headline>
      <AbsoluteFill
        style={{
          backgroundColor: '#000000',
          opacity: interpolate(frame, [66, 74], [0, 1], clamp),
        }}
      />
    </AbsoluteFill>
  )
}
