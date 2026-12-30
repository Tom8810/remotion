import { ThreeCanvas } from '@remotion/three'
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

import { Camera } from '../scene/Camera'
import { clamp } from '../scene/clamp'
import { LID_SIZE } from '../scene/dimensions'
import { Lid } from '../scene/Lid'
import { PlainRoad } from '../scene/PlainRoad'
import { Street } from '../scene/Street'
import { Sun } from '../scene/Sun'
import { Headline } from '../text/Headline'
import { Label } from '../text/Label'

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const lidX = interpolate(frame, [0, 75], [-24, 24], clamp)
  // ふたより少し遅く並走し、画面の左から右へ抜けていくように見せる。
  const cameraX = interpolate(frame, [0, 75], [-21.8, 21.8], clamp)
  const radius = LID_SIZE / 2

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      <Camera
        fov={46}
        position={[cameraX + 1.5, 5.4, 21]}
        target={[cameraX, 3.4, 0]}
      />
      <Sun center={[lidX, 0, 0]} />
      <Street lane={false} />
      <PlainRoad size={900} />
      {/* 速さが分かるように、破線を並べる */}
      {Array.from({ length: 13 }, (_, i) => (
        <mesh
          key={i}
          position={[(i - 6) * 12, 0.02, -9]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[6, 1]} />
          <meshStandardMaterial color="#f4f4ee" roughness={0.9} />
        </mesh>
      ))}
      {/* すべらずに転がるので、回転は進んだ距離 ÷ 半径 */}
      <Lid
        roundness={1}
        position={[lidX, radius, 0]}
        rotation={[0, 0, -lidX / radius]}
      />
    </ThreeCanvas>
  )
}

/** D-1: 丸いふたは転がして運べる。 */
export const CutD1: React.FC = () => {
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
        しかも、転がせる
      </Headline>
      <Label
        name="紺ラベル"
        style={{
          backgroundColor: '#06243c',
          opacity: interpolate(frame, [20, 25], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        運ぶのも交換もラク
      </Label>
    </AbsoluteFill>
  )
}
