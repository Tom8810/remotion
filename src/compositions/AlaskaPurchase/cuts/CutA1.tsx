import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE } from '../map/colors'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Headline } from '../text/Headline'
import { PlaceName } from '../text/PlaceName'

/** A-1: アメリカ本土と、離れたアラスカだけが青く光る。 */
export const CutA1: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.continent },
    { at: 90, view: VIEWS.continentNear },
  ])
  const america = interpolate(frame, [2, 12], [0, 1], clamp)
  const alaska = interpolate(frame, [17, 27], [0, 1], clamp)

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        territories={[
          {
            shape: 'america',
            color: AMERICA_BLUE,
            opacity: america,
            glow: interpolate(frame, [2, 10, 34], [0, 1, 0], clamp),
          },
          { shape: 'hawaii', color: AMERICA_BLUE, opacity: america },
          {
            shape: 'alaska',
            color: AMERICA_BLUE,
            opacity: alaska,
            glow: interpolate(
              frame,
              [17, 25, 45, 60, 75, 90],
              [0, 1, 0.45, 1, 0.45, 0],
              clamp,
            ),
          },
        ]}
      />
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [84, 90], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {'なぜ、ここも\nアメリカ？'}
      </Headline>
      <PlaceName
        name="表示 アメリカ"
        style={{
          left: toScreen(camera, [-107, 41])[0],
          top: toScreen(camera, [-107, 41])[1],
          opacity: interpolate(frame, [6, 14, 84, 90], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        アメリカ
      </PlaceName>
      <PlaceName
        name="表示 アラスカ"
        style={{
          left: toScreen(camera, [-152.5, 64.8])[0],
          top: toScreen(camera, [-152.5, 64.8])[1],
          opacity: interpolate(frame, [21, 29, 84, 90], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        アラスカ
      </PlaceName>
    </AbsoluteFill>
  )
}
