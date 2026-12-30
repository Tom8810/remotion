import { ThreeCanvas } from '@remotion/three'
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

import { Camera } from '../scene/Camera'
import { clamp } from '../scene/clamp'
import { LID_THICKNESS } from '../scene/dimensions'
import { Hole } from '../scene/Hole'
import { Lid } from '../scene/Lid'
import { Street } from '../scene/Street'
import { Sun } from '../scene/Sun'
import { Headline } from '../text/Headline'
import { Label } from '../text/Label'

const LANDING_FRAME = 28

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const seated = -LID_THICKNESS / 2 + 0.03
  // はまった瞬間の小さな揺れ。0.4 秒ほどで収まる。
  const elapsed = Math.max(0, frame - LANDING_FRAME)
  const shake =
    frame < LANDING_FRAME
      ? 0
      : 0.16 * Math.exp(-elapsed / 4) * Math.cos(elapsed * 1.5)

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      <Camera
        fov={46}
        position={[
          interpolate(frame, [0, 75], [-8.5, -6.5], clamp),
          9.5 + shake,
          interpolate(frame, [0, 75], [15.5, 14], clamp),
        ]}
        target={[0, 0.4 + shake, 0]}
      />
      <Sun />
      <Street />
      <Hole roundness={0} />
      <Lid
        roundness={0}
        position={[
          0,
          interpolate(frame, [0, LANDING_FRAME], [6.5, seated], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          }),
          0,
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </ThreeCanvas>
  )
}

/** B-1: 四角いふたが下りて、ぴったりはまる。 */
export const CutB1: React.FC = () => {
  const frame = useCurrentFrame()

  return (
    <AbsoluteFill>
      <Scene />
      <Headline
        name="見出し"
        style={{
          opacity: interpolate(frame, [28, 31], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          scale: interpolate(frame, [28, 37], [0.7, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.34, 1.56, 0.64, 1),
          }),
        }}
      >
        ぴったりはまる
      </Headline>
      <Label
        name="緑ラベル"
        style={{
          backgroundColor: '#0c6048',
          opacity: interpolate(frame, [38, 43], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        ここまでは問題なし
      </Label>
    </AbsoluteFill>
  )
}
