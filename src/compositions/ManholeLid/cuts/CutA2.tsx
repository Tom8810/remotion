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
import { Label } from '../text/Label'
import { Paper } from '../text/Paper'

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const roundness = interpolate(frame, [15, 36], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  })
  const angle = interpolate(frame, [0, 90], [-0.5, 0.42], clamp)

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      <Camera
        fov={44}
        position={[Math.sin(angle) * 13, 13.5, Math.cos(angle) * 13]}
        target={[0, -0.6, 0]}
      />
      <Sun />
      <Street />
      <Hole roundness={roundness} />
      <Lid
        roundness={roundness}
        position={[0, -LID_THICKNESS / 2 + 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </ThreeCanvas>
  )
}

/** A-2: ふたと穴が、幅を変えずに丸から四角へ変わる。 */
export const CutA2: React.FC = () => {
  const frame = useCurrentFrame()

  return (
    <AbsoluteFill>
      <Scene />
      <Paper
        name="紙の問い"
        style={{
          scale: interpolate(frame, [2, 11], [0.7, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.34, 1.56, 0.64, 1),
          }),
          opacity: interpolate(frame, [2, 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        四角だと、何が困る？
      </Paper>
      <Label
        name="緑ラベル"
        style={{
          backgroundColor: '#0c6048',
          opacity: interpolate(frame, [32, 37], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        同じ60cmで作ってみよう
      </Label>
    </AbsoluteFill>
  )
}
