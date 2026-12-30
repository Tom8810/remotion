import { Building, type BuildingProps } from './Building'
import { PlainRoad } from './PlainRoad'
import { Sky } from './Sky'

/** 坂の角度（ラジアン）。約 18 度。奥へ向かって下る。 */
export const SLOPE_ANGLE = 0.32

const buildings: readonly BuildingProps[] = [
  { seed: 'a', x: -74, z: -70, width: 60, height: 55, wall: '#c9d3dc' },
  { seed: 'c', x: 72, z: -80, width: 58, height: 46, wall: '#dbcbb8' },
  { seed: 'b', x: -78, z: -150, width: 62, height: 72, wall: '#b9c9d8' },
  { seed: 'd', x: 78, z: -165, width: 62, height: 66, wall: '#c3cfda' },
  { seed: 'f', x: -84, z: -240, width: 70, height: 82, wall: '#bccddd' },
  { seed: 'e', x: 84, z: -260, width: 70, height: 77, wall: '#b3c7da' },
]

type SlopeProps = {
  /** 坂の上に置くもの。坂の面が y = 0 になる。 */
  readonly children: React.ReactNode
}

/** 奥へ下る坂道。ビルは垂直のまま、坂に沿って下げる。 */
export const Slope: React.FC<SlopeProps> = ({ children }) => (
  <>
    <Sky />
    {buildings.map((building) => (
      <Building
        key={building.seed}
        {...building}
        base={building.z * Math.tan(SLOPE_ANGLE) - 12}
      />
    ))}
    <group rotation={[-SLOPE_ANGLE, 0, 0]}>
      <PlainRoad size={1400} />
      {[-34, 34].map((x) => (
        <mesh key={x} position={[x, 0.7, 0]} receiveShadow>
          <boxGeometry args={[20, 1.4, 1400]} />
          <meshStandardMaterial color="#c6cbd0" roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <mesh
          key={i}
          position={[0, 0.03, 20 - i * 20]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[1.2, 10]} />
          <meshStandardMaterial color="#f4f4ee" roughness={0.9} />
        </mesh>
      ))}
      {children}
    </group>
  </>
)
