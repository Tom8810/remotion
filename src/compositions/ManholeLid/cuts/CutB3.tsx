import { ThreeCanvas } from '@remotion/three'
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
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
import { Label } from '../text/Label'
import { Note } from '../text/Note'

/** B-3 前半: 上から落下を追う。 */
const FallFromAbove: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const move = { ...clamp, easing: Easing.bezier(0.45, 0, 0.3, 1) }

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      <Camera
        fov={48}
        position={[
          interpolate(frame, [0, 34], [7.5, 1.4], move),
          interpolate(frame, [0, 34], [7, 17], move),
          interpolate(frame, [0, 34], [18, 3.2], move),
        ]}
        target={[
          0,
          interpolate(frame, [0, 34], [3.4, -5], move),
          interpolate(frame, [0, 34], [0, 0.2], move),
        ]}
      />
      <Sun />
      <Street />
      <Hole roundness={0} />
      {/* 穴の対角線の向き（45 度）に立てたまま、まっすぐ落とす */}
      <Lid
        roundness={0}
        rotation={[0, Math.PI / 4, 0]}
        position={[
          0,
          interpolate(frame, [6, 45], [3.3, -24], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          }),
          0,
        ]}
      />
    </ThreeCanvas>
  )
}

/** B-3 後半: 穴の底から見上げる。ふたが迫り、ぶつかる前に終わる。 */
const FallFromBelow: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const fall = { ...clamp, easing: Easing.in(Easing.quad) }

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <Camera
        fov={62}
        up={[0, 0, -1]}
        position={[
          interpolate(frame, [0, 45], [1.4, 0.6], clamp),
          -28,
          interpolate(frame, [0, 45], [2.6, 2], clamp),
        ]}
        target={[0, 0, 0]}
      />
      <Sun ambient={1.1} />
      <pointLight
        position={[0.4, -27, 0.4]}
        intensity={60}
        distance={40}
        color="#d3e4f5"
      />
      <Street />
      <Hole roundness={0} />
      <group
        position={[0, interpolate(frame, [0, 45], [-3.4, -22], fall), 0]}
        rotation={[0, Math.PI / 4, 0]}
      >
        <Lid
          roundness={0}
          // 縁を抜けてから回し始める。早いと縁にめり込む
          rotation={[interpolate(frame, [12, 45], [0.15, 1], clamp), 0, 0]}
        />
      </group>
    </ThreeCanvas>
  )
}

/** B-3: 四角いふたが穴へ落ちる。 */
export const CutB3: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  return (
    <AbsoluteFill style={{ backgroundColor: '#0c1e3c' }}>
      <Sequence name="上から追う" durationInFrames={1.5 * fps}>
        <FallFromAbove />
      </Sequence>
      <Sequence name="穴の底から見上げる" from={1.5 * fps}>
        <FallFromBelow />
      </Sequence>

      <Headline
        name="見出し"
        style={{
          opacity: interpolate(frame, [15, 19], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          scale: interpolate(frame, [15, 24], [0.7, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.34, 1.56, 0.64, 1),
          }),
        }}
      >
        穴に落ちた！
      </Headline>
      <Label
        name="赤ラベル"
        style={{
          backgroundColor: '#ba2430',
          opacity: interpolate(frame, [32, 37], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        下に人がいたら大けが
      </Label>
      <Note
        name="注記"
        style={{
          opacity: interpolate(frame, [38, 43], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        丸いふたでも40〜50kg
      </Note>
    </AbsoluteFill>
  )
}
