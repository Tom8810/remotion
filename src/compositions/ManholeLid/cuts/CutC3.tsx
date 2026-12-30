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
import { HOLE_SIZE, LID_THICKNESS } from '../scene/dimensions'
import { GroundSection } from '../scene/GroundSection'
import { jamPose } from '../scene/jam'
import { Lid } from '../scene/Lid'
import { Street } from '../scene/Street'
import { Sun } from '../scene/Sun'
import { Headline } from '../text/Headline'
import { Label } from '../text/Label'
import { Note } from '../text/Note'

const RAISED_Y = 4
const upright = jamPose(0)
const leaning = jamPose(0.6)

/** 落として引っかかる → 持ち上げて傾ける → もう一度引っかかる。 */
const TestedLid: React.FC = () => {
  const frame = useCurrentFrame()
  const change = { ...clamp, easing: Easing.inOut(Easing.cubic) }

  return (
    <group
      position={[
        0,
        interpolate(
          frame,
          [6, 18, 34, 48, 54, 66],
          [RAISED_Y, upright.y, upright.y, RAISED_Y, RAISED_Y, leaning.y],
          {
            ...clamp,
            easing: [
              Easing.in(Easing.quad),
              Easing.linear,
              Easing.inOut(Easing.cubic),
              Easing.linear,
              Easing.in(Easing.quad),
            ],
          },
        ),
        interpolate(frame, [38, 52], [upright.z, leaning.z], change),
      ]}
      rotation={[
        interpolate(frame, [38, 52], [-upright.lean, -leaning.lean], change),
        0,
        0,
      ]}
    >
      {/* 向きが変わったと分かるよう、模様も回す */}
      <Lid
        roundness={1}
        rotation={[0, 0, interpolate(frame, [36, 52], [0, 0.9], change)]}
      />
    </group>
  )
}

/** 引っかかっている 2 か所を囲む黄色い輪。止まっているあいだだけ出す。 */
const ContactMarks: React.FC = () => {
  const frame = useCurrentFrame()
  const opacity = interpolate(
    frame,
    [18, 21, 32, 34, 66, 69],
    [0, 1, 1, 0, 0, 1],
    clamp,
  )

  return [-1, 1].map((side) => (
    <mesh
      key={side}
      position={[(side * HOLE_SIZE) / 2, -LID_THICKNESS, 0.15]}
      renderOrder={1}
    >
      <torusGeometry args={[0.7, 0.07, 12, 48]} />
      <meshBasicMaterial
        color="#ffe45c"
        transparent
        opacity={opacity}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  ))
}

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <fog attach="fog" args={['#d5e5f1', 90, 620]} />
      <Camera
        fov={42}
        position={[
          interpolate(frame, [0, 105], [1.5, 9], clamp),
          5.2,
          interpolate(frame, [0, 105], [25, 22], clamp),
        ]}
        target={[0, 0.2, 0]}
      />
      {/* 切り口の影が込み入るので、このカットでは影を落とさない */}
      <Sun shadows={false} />
      <Street lane={false} />
      <GroundSection />
      <TestedLid />
      <ContactMarks />
    </ThreeCanvas>
  )
}

/** C-3: 丸いふたは、立てても傾けても穴に引っかかる。 */
export const CutC3: React.FC = () => {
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
        立てても、傾けても…
      </Headline>
      <Label
        name="緑ラベル"
        style={{
          backgroundColor: '#0c6048',
          opacity: interpolate(frame, [66, 69], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          scale: interpolate(frame, [66, 75], [0.7, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.34, 1.56, 0.64, 1),
          }),
        }}
      >
        落ちない！
      </Label>
      <Note
        name="注記"
        style={{
          opacity: interpolate(frame, [20, 25], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        ふたは穴よりひと回り大きい
      </Note>
    </AbsoluteFill>
  )
}
