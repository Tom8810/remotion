import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong, pixelsPerKm, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE } from '../map/colors'
import { JapanShape } from '../map/JapanShape'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Headline } from '../text/Headline'
import { PlaceName } from '../text/PlaceName'

/** 4 つの日本の、東経 137 度、北緯 38 度の位置（px）。つながって見えないよう、斜めにずらす。 */
const JAPAN_PLACES = [
  { x: 290, y: 1190 },
  { x: 470, y: 1245 },
  { x: 650, y: 1300 },
  { x: 830, y: 1355 },
] as const

/** C-3: アラスカの下に、同じ縮尺の日本が 4 つ並ぶ。 */
export const CutC3: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.alaskaPriced },
    { at: 24, view: VIEWS.comparison },
  ])

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        dim={0.72}
        territories={[{ shape: 'alaska', color: AMERICA_BLUE }]}
      />
      {JAPAN_PLACES.map(({ x, y }, i) => (
        <JapanShape
          key={x}
          scale={pixelsPerKm(camera)}
          style={{
            left: x,
            top: y,
            opacity: interpolate(
              frame,
              [26 + i * 9, 31 + i * 9, 97, 104],
              [0, 1, 1, 0],
              clamp,
            ),
            translate: interpolate(
              frame,
              [26 + i * 9, 35 + i * 9],
              ['0px 60px', '0px 0px'],
              { ...clamp, easing: Easing.out(Easing.cubic) },
            ),
          }}
        />
      ))}
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [2, 10, 98, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        広さは、日本の約4倍
      </Headline>
      <PlaceName
        name="表示 アラスカ"
        style={{
          left: toScreen(camera, [-152.5, 64.8])[0],
          top: toScreen(camera, [-152.5, 64.8])[1],
          opacity: interpolate(frame, [18, 26, 98, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        アラスカ
      </PlaceName>
      <PlaceName
        name="表示 日本"
        style={{
          left: 170,
          top: 1075,
          opacity: interpolate(frame, [30, 38, 98, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        日本
      </PlaceName>
    </AbsoluteFill>
  )
}
