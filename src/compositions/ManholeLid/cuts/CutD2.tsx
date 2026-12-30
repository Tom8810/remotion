import { ThreeCanvas } from '@remotion/three'
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Interactive,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

import { Camera } from '../scene/Camera'
import { clamp } from '../scene/clamp'
import { LID_SIZE } from '../scene/dimensions'
import { Lid } from '../scene/Lid'
import { Slope, SLOPE_ANGLE } from '../scene/Slope'
import { Sun } from '../scene/Sun'
import { Headline } from '../text/Headline'
import { Label } from '../text/Label'

/** 進む向き。真後ろからだとふたが細い線に見えるので、少し左へ向ける。 */
const HEADING = 0.16

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const radius = LID_SIZE / 2
  const distance = interpolate(frame, [0, 90], [0, 115], {
    ...clamp,
    easing: Easing.in(Easing.poly(1.8)),
  })
  const x = 3 - Math.sin(HEADING) * distance
  const z = 1 - Math.cos(HEADING) * distance

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 120, 620]} />
      {/* 斜め横から見て、水平な窓の列と坂の傾きの差を見せる */}
      <Camera
        fov={50}
        position={[
          interpolate(frame, [0, 90], [17, 18], clamp),
          interpolate(frame, [0, 90], [5, 9], clamp),
          interpolate(frame, [0, 90], [15, 13], clamp),
        ]}
        target={[
          interpolate(frame, [0, 90], [0, -6], clamp),
          interpolate(frame, [0, 90], [2, -6], clamp),
          interpolate(frame, [0, 90], [-3, -40], clamp),
        ]}
      />
      <Sun
        center={[
          x,
          z * Math.sin(SLOPE_ANGLE),
          z * Math.cos(SLOPE_ANGLE),
        ]}
      />
      <Slope>
        <group position={[x, radius, z]} rotation={[0, HEADING, 0]}>
          {/* 表の面を +X に向け、進んだ距離の分だけ回す */}
          <group rotation={[-distance / radius, 0, 0]}>
            <Lid roundness={1} rotation={[0, Math.PI / 2, 0]} />
          </group>
        </group>
      </Slope>
    </ThreeCanvas>
  )
}

/** D-2: 坂道では止まらない。最後の 0.5 秒で暗転する。 */
export const CutD2: React.FC = () => {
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
        ただし、坂道では…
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
        どこまでも転がりそう
      </Label>
      <Interactive.Div
        name="暗転"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#000000',
          opacity: interpolate(frame, [75, 89], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      />
    </AbsoluteFill>
  )
}
