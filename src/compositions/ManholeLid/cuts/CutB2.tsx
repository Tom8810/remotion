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
import { Hole } from '../scene/Hole'
import { Lid } from '../scene/Lid'
import { Street } from '../scene/Street'
import { Sun } from '../scene/Sun'
import { Headline } from '../text/Headline'
import { Note } from '../text/Note'

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const move = { ...clamp, easing: Easing.inOut(Easing.cubic) }

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      {/* 最後の位置と向きは、B-3 の最初とそろえて途切れなくつなぐ */}
      <Camera
        fov={48}
        position={[
          interpolate(frame, [0, 74], [-5, 7.5], move),
          interpolate(frame, [0, 74], [11, 7], move),
          interpolate(frame, [0, 74], [17, 18], move),
        ]}
        target={[0, interpolate(frame, [0, 74], [2, 3.4], move), 0]}
      />
      <Sun />
      <Street />
      <Hole roundness={0} />
      <group
        position={[0, interpolate(frame, [0, 24], [2.2, 3.3], move), 0]}
        rotation={[0, interpolate(frame, [30, 54], [0, Math.PI / 4], move), 0]}
      >
        <Lid
          roundness={0}
          rotation={[interpolate(frame, [2, 26], [-Math.PI / 2, 0], move), 0, 0]}
        />
      </group>
    </ThreeCanvas>
  )
}

/** B-2: 四角いふたを立て、穴の対角線の向きへ回す。 */
export const CutB2: React.FC = () => {
  const frame = useCurrentFrame()

  return (
    <AbsoluteFill>
      <Scene />
      <Headline
        name="見出し"
        style={{
          opacity: interpolate(frame, [2, 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        立てて、斜めに向けると…
      </Headline>
      <Note
        name="注記"
        style={{
          opacity: interpolate(frame, [12, 17], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        固定しないふたと仮定
      </Note>
    </AbsoluteFill>
  )
}
