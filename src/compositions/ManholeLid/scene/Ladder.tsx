import { NECK_BOTTOM, SHAFT_RADIUS } from './dimensions'

type LadderProps = {
  readonly count: number
}

/** たて穴の足掛け。30cm おきに、奥（-Z 側）の壁に並ぶ。 */
export const Ladder: React.FC<LadderProps> = ({ count }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <group
        key={i}
        position={[0, NECK_BOTTOM - 2 - i * 3, -SHAFT_RADIUS + 0.55]}
      >
        <mesh receiveShadow>
          <boxGeometry args={[2.6, 0.24, 0.24]} />
          <meshStandardMaterial color="#e8b923" roughness={0.6} />
        </mesh>
        {[-1.2, 1.2].map((x) => (
          <mesh key={x} position={[x, 0, -0.3]} receiveShadow>
            <boxGeometry args={[0.24, 0.24, 0.7]} />
            <meshStandardMaterial color="#e8b923" roughness={0.6} />
          </mesh>
        ))}
      </group>
    ))}
  </>
)
