import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE, RUSSIA_RED } from '../map/colors'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Headline } from '../text/Headline'
import { PlaceName } from '../text/PlaceName'
import { Year } from '../text/Year'

/** A-2: アラスカの青が引き、ロシアの赤が海峡を越えて広がる。 */
export const CutA2: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.continentNear },
    { at: 42, view: { ...VIEWS.strait, width: 4700 } },
    { at: 105, view: VIEWS.strait },
  ])
  const america = interpolate(frame, [0, 18], [1, 0], clamp)
  const outline = interpolate(frame, [72, 92], [0, 1], clamp)
  const spread = {
    from: [160, 66],
    radius: interpolate(frame, [24, 72], [0, 5200], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    }),
  } as const

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        territories={[
          { shape: 'america', color: AMERICA_BLUE, opacity: america },
          { shape: 'hawaii', color: AMERICA_BLUE, opacity: america },
          {
            shape: 'alaska',
            color: AMERICA_BLUE,
            reveal: {
              from: [-172, 60],
              radius: interpolate(frame, [0, 26], [4200, 0], clamp),
            },
            outline: interpolate(frame, [0, 10], [1, 0], clamp),
          },
          { shape: 'russia', color: RUSSIA_RED, reveal: spread, outline },
          {
            shape: 'alaska',
            color: RUSSIA_RED,
            reveal: spread,
            outline,
            glow: interpolate(frame, [66, 76, 100], [0, 0.9, 0], clamp),
          },
        ]}
      />
      <Year
        name="表示 年号"
        style={{
          opacity: interpolate(frame, [8, 16, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        1866年
      </Year>
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [10, 18, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        もとは、ロシア領
      </Headline>
      <PlaceName
        name="表示 ロシア"
        style={{
          left: toScreen(camera, [168, 66.2])[0],
          top: toScreen(camera, [168, 66.2])[1],
          opacity: interpolate(frame, [44, 52, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        ロシア
      </PlaceName>
    </AbsoluteFill>
  )
}
