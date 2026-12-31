import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { BRITAIN_YELLOW, RUSSIA_RED } from '../map/colors'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Headline } from '../text/Headline'
import { PlaceName } from '../text/PlaceName'

/** B-2: アラスカのすぐ隣で、イギリス領が国境まで広がる。 */
export const CutB2: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.alaska },
    { at: 45, view: { ...VIEWS.frontier, width: 5100 } },
    { at: 120, view: VIEWS.frontier },
  ])

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        territories={[
          { shape: 'russia', color: RUSSIA_RED },
          {
            shape: 'canada',
            color: BRITAIN_YELLOW,
            reveal: {
              from: [-75, 55],
              radius: interpolate(frame, [12, 66], [0, 6800], {
                ...clamp,
                easing: Easing.inOut(Easing.quad),
              }),
            },
            outline: interpolate(frame, [66, 86], [0, 1], clamp),
          },
          { shape: 'alaska', color: RUSSIA_RED },
        ]}
        frontierGlow={interpolate(
          frame,
          [58, 66, 78, 88, 100],
          [0, 1, 0.5, 1, 0.7],
          clamp,
        )}
      />
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [2, 10, 114, 120], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {'しかも隣は、\n最大のライバル'}
      </Headline>
      <PlaceName
        name="表示 ロシア領"
        style={{
          left: toScreen(camera, [-153, 64.6])[0],
          top: toScreen(camera, [-153, 64.6])[1],
          opacity: interpolate(frame, [26, 34, 114, 120], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        ロシア領
      </PlaceName>
      <PlaceName
        name="表示 イギリス領"
        style={{
          left: toScreen(camera, [-114, 60])[0],
          top: toScreen(camera, [-114, 60])[1],
          opacity: interpolate(frame, [52, 60, 114, 120], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        イギリス領
      </PlaceName>
    </AbsoluteFill>
  )
}
