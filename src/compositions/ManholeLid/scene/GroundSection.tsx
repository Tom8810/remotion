import { ExtrudeGeometry, Shape } from 'three'

import {
  FRAME_SIZE,
  HOLE_SIZE,
  LID_THICKNESS,
  NECK_BOTTOM,
  SEAT_SIZE,
  SHAFT_BOTTOM,
  SHAFT_RADIUS,
} from './dimensions'
import { getAsphaltTexture } from './textures'
import { useGeometry } from './useGeometry'

const WALL_RADIUS = SHAFT_RADIUS + 0.8
const LEDGE_BOTTOM = -LID_THICKNESS - 0.4

/** 手前側を切り落とした輪。切り口は z = 0。 */
const halfRing = (inner: number, outer: number): Shape =>
  new Shape()
    .moveTo(inner, 0)
    .lineTo(outer, 0)
    .absarc(0, 0, outer, 0, Math.PI, false)
    .lineTo(-inner, 0)
    .absarc(0, 0, inner, Math.PI, 0, true)

/** 手前側を切り落とした、丸い穴の開いた地面。 */
const halfGround = (inner: number, extent: number): Shape =>
  new Shape()
    .moveTo(inner, 0)
    .lineTo(extent, 0)
    .lineTo(extent, extent)
    .lineTo(-extent, extent)
    .lineTo(-extent, 0)
    .lineTo(-inner, 0)
    .absarc(0, 0, inner, Math.PI, 0, true)

type LayerProps = {
  readonly createShape: () => Shape
  readonly top: number
  readonly bottom: number
  readonly children: React.ReactNode
}

const Layer: React.FC<LayerProps> = ({
  createShape,
  top,
  bottom,
  children,
}) => {
  // 形は固定なので、作り直すのは高さが変わったときだけでよい。
  const geometry = useGeometry(
    () =>
      new ExtrudeGeometry(createShape(), {
        depth: top - bottom,
        bevelEnabled: false,
        curveSegments: 48,
      }),
    [top, bottom],
  )

  return (
    <mesh
      geometry={geometry}
      position={[0, bottom, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      castShadow
      receiveShadow
    >
      {children}
    </mesh>
  )
}

const Iron: React.FC = () => (
  <meshStandardMaterial color="#c3ced9" roughness={0.5} metalness={0.2} />
)
const Concrete: React.FC = () => (
  <meshStandardMaterial color="#7f8a96" roughness={0.9} />
)

/** 丸い穴の断面。道路、受け枠、たて穴を z = 0 で切り、奥の半分だけを見せる。 */
export const GroundSection: React.FC = () => (
  <group>
    <Layer
      createShape={() => halfGround(FRAME_SIZE / 2, 450)}
      top={0}
      bottom={-LID_THICKNESS}
    >
      <meshStandardMaterial map={getAsphaltTexture()} roughness={0.95} />
    </Layer>
    <Layer
      createShape={() => halfGround(WALL_RADIUS, 60)}
      top={-LID_THICKNESS}
      bottom={SHAFT_BOTTOM}
    >
      <meshStandardMaterial color="#8d6f55" roughness={1} />
    </Layer>

    {/* 受け枠。下の段が内側へ張り出して、ふたを支える */}
    <Layer
      createShape={() => halfRing(SEAT_SIZE / 2, FRAME_SIZE / 2)}
      top={0.03}
      bottom={-LID_THICKNESS}
    >
      <Iron />
    </Layer>
    <Layer
      createShape={() => halfRing(HOLE_SIZE / 2, FRAME_SIZE / 2)}
      top={-LID_THICKNESS}
      bottom={LEDGE_BOTTOM}
    >
      <Iron />
    </Layer>

    <Layer
      createShape={() => halfRing(FRAME_SIZE / 2, WALL_RADIUS)}
      top={-LID_THICKNESS}
      bottom={LEDGE_BOTTOM}
    >
      <Concrete />
    </Layer>
    <Layer
      createShape={() => halfRing(HOLE_SIZE / 2, WALL_RADIUS)}
      top={LEDGE_BOTTOM}
      bottom={NECK_BOTTOM}
    >
      <Concrete />
    </Layer>
    <Layer
      createShape={() => halfRing(SHAFT_RADIUS, WALL_RADIUS)}
      top={NECK_BOTTOM}
      bottom={SHAFT_BOTTOM}
    >
      <Concrete />
    </Layer>
  </group>
)
