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

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const move = { ...clamp, easing: Easing.out(Easing.sin) }

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      <Camera
        fov={50}
        position={[
          interpolate(frame, [0, 90], [-3.2, -1.2], move),
          interpolate(frame, [0, 90], [1.7, 4.4], move),
          interpolate(frame, [0, 90], [19, 11.5], move),
        ]}
        target={[0, interpolate(frame, [0, 90], [2.2, 0.5], move), 0]}
      />
      <Sun />
      <Street />
      <Hole roundness={1} />
      <Lid
        roundness={1}
        position={[0, -LID_THICKNESS / 2 + 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </ThreeCanvas>
  )
}

/** A-1: 道路の丸いふたに寄る。1 枚目の絵になるので、見出しは最初から出す。 */
export const CutA1: React.FC = () => {
  const frame = useCurrentFrame()

  return (
    <AbsoluteFill>
      <Scene />
      <Headline name="見出し" style={{ fontSize: 76 }}>
        {'マンホールのふたを\n四角にしたら？'}
      </Headline>
      <Label
        name="紺ラベル"
        style={{
          backgroundColor: '#06243c',
          opacity: interpolate(frame, [30, 35], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        なぜ丸い形？
      </Label>
    </AbsoluteFill>
  )
}
