import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { RUSSIA_RED } from '../map/colors'
import type { LonLat } from '../map/projection'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Caption } from '../text/Caption'
import { Headline } from '../text/Headline'

/** 海岸沿いの点。人の少なさを示す絵で、実際の集落の位置ではない。 */
const SETTLERS: readonly LonLat[] = [
  [-135.3, 57.1],
  [-152.5, 57.8],
  [-134.2, 57.6],
  [-151.3, 60.4],
  [-153.6, 57.3],
  [-136.0, 58.0],
  [-149.4, 60.3],
  [-158.6, 56.2],
  [-132.6, 56.3],
  [-146.4, 60.9],
  [-162.2, 55.2],
  [-152.9, 58.2],
  [-139.6, 59.7],
  [-162.0, 63.4],
  [-158.4, 59.0],
]

/** B-1: 広いアラスカに、定住者を表す点がまばらに現れる。 */
export const CutB1: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.strait },
    { at: 36, view: { ...VIEWS.alaska, width: 3150 } },
    { at: 120, view: VIEWS.alaska },
  ])

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        territories={[
          { shape: 'russia', color: RUSSIA_RED },
          { shape: 'alaska', color: RUSSIA_RED },
        ]}
      />
      <svg
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          opacity: interpolate(frame, [112, 120], [1, 0], clamp),
        }}
      >
        {SETTLERS.map((place, i) => {
          const [x, y] = toScreen(camera, place)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={interpolate(
                frame,
                [34 + i * 1.6, 39 + i * 1.6, 43 + i * 1.6],
                [0, 13, 9],
                clamp,
              )}
              fill="#ffffff"
              stroke="#3a0d08"
              strokeWidth={2.5}
            />
          )
        })}
      </svg>
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [2, 10, 114, 120], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        守るお金がない
      </Headline>
      <Caption
        name="下 補足"
        style={{
          opacity: interpolate(frame, [34, 42, 114, 120], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {'ロシアの定住者は\n400人以下'}
      </Caption>
    </AbsoluteFill>
  )
}
