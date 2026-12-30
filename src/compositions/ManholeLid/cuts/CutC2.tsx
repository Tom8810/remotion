import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion'

import { clamp } from '../scene/clamp'
import { LID_THICKNESS } from '../scene/dimensions'
import { Lid } from '../scene/Lid'
import { TopView } from '../scene/TopView'
import { Callout } from '../text/Callout'
import { DimensionLine, Leader } from '../text/DimensionLine'
import { Headline } from '../text/Headline'
import { Label } from '../text/Label'

const CENTER_X = 540
const CENTER_Y = 900
const RADIUS = 300

/** 中心を通る寸法線。半回転しても長さは変わらない。 */
const TurningLine: React.FC = () => {
  const frame = useCurrentFrame()
  const angle = interpolate(frame, [14, 76], [0, Math.PI], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  })
  const x = Math.cos(angle) * RADIUS
  const y = -Math.sin(angle) * RADIUS

  return (
    <>
      <DimensionLine
        from={[CENTER_X - x, CENTER_Y - y]}
        to={[CENTER_X + x, CENTER_Y + y]}
        progress={interpolate(frame, [0, 10], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })}
      />
      <Leader
        from={[800, 1262]}
        to={[CENTER_X, CENTER_Y]}
        opacity={interpolate(frame, [8, 12], [0, 1], clamp)}
      />
    </>
  )
}

/** C-2: 丸は、どの向きに測っても幅が同じ。 */
export const CutC2: React.FC = () => {
  const frame = useCurrentFrame()

  return (
    <AbsoluteFill>
      <TopView>
        <Lid
          roundness={1}
          position={[0, LID_THICKNESS / 2, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </TopView>
      <TurningLine />
      <Callout
        name="幅"
        style={{
          left: 800,
          top: 1290,
          opacity: interpolate(frame, [8, 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        60cm
      </Callout>
      <Headline
        name="見出し"
        style={{
          opacity: interpolate(frame, [2, 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        丸なら、どこを測っても
      </Headline>
      <Label
        name="緑ラベル"
        style={{
          backgroundColor: '#0c6048',
          opacity: interpolate(frame, [34, 39], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        幅はずっと同じ
      </Label>
    </AbsoluteFill>
  )
}
