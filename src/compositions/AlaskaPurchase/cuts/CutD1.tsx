import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE } from '../map/colors'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Newspaper } from '../props/Newspaper'
import { Caption } from '../text/Caption'
import { Headline } from '../text/Headline'

/** D-1: 暗くした地図の上に、古い新聞風の紙が滑り込む。 */
export const CutD1: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.comparison },
    { at: 105, view: { ...VIEWS.comparison, width: 3900 } },
  ])

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        dim={0.72}
        territories={[
          {
            shape: 'alaska',
            color: AMERICA_BLUE,
            opacity: interpolate(frame, [0, 14], [1, 0.45], clamp),
          },
        ]}
      />
      <Newspaper
        headline={interpolate(frame, [30, 37], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        })}
        style={{
          rotate: interpolate(frame, [2, 22, 105], ['7deg', '-3deg', '-2deg'], {
            ...clamp,
            easing: Easing.out(Easing.cubic),
          }),
          translate: interpolate(frame, [2, 22], ['1150px 60px', '0px 0px'], {
            ...clamp,
            easing: Easing.out(Easing.cubic),
          }),
        }}
      >
        スワードの愚行
      </Newspaper>
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [4, 12, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        当時は、笑われた
      </Headline>
      <Caption
        name="下 補足"
        style={{
          opacity: interpolate(frame, [40, 48, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        スワード＝買った国務長官
      </Caption>
    </AbsoluteFill>
  )
}
