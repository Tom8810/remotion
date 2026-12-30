import { Building, type BuildingProps } from './Building'
import { Sky } from './Sky'

const buildings: readonly BuildingProps[] = [
  { seed: 'a', x: -98, z: -150, width: 62, height: 50, wall: '#c9d3dc' },
  { seed: 'b', x: -30, z: -190, width: 58, height: 71, wall: '#b9c9d8' },
  { seed: 'c', x: 34, z: -165, width: 52, height: 41, wall: '#dbcbb8' },
  { seed: 'd', x: 92, z: -185, width: 60, height: 63, wall: '#c3cfda' },
  { seed: 'e', x: 5, z: -300, width: 80, height: 109, wall: '#b3c7da' },
  { seed: 'f', x: 150, z: -270, width: 80, height: 96, wall: '#bccddd' },
  { seed: 'g', x: -165, z: -260, width: 80, height: 89, wall: '#bccddd' },
]

type StreetProps = {
  /** 手前へ伸びる白線を引くか。断面や横からのカットでは消す。 */
  readonly lane?: boolean
}

/** 空、歩道、白線、ビル。道路の面そのものは持たない。 */
export const Street: React.FC<StreetProps> = ({ lane = true }) => (
  <group>
    <Sky />

    <mesh position={[0, 0.7, -72]} receiveShadow>
      <boxGeometry args={[900, 1.4, 70]} />
      <meshStandardMaterial color="#c6cbd0" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.02, -28]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[900, 1.5]} />
      <meshStandardMaterial color="#f4f4ee" roughness={0.9} />
    </mesh>
    {lane && (
      <mesh position={[-9, 0.02, 60]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 150]} />
        <meshStandardMaterial color="#f4f4ee" roughness={0.9} />
      </mesh>
    )}

    {buildings.map((building) => (
      <Building key={building.seed} {...building} />
    ))}
  </group>
)
