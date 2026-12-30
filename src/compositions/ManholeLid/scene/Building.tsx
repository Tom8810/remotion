import { getWindowTexture } from './textures'

export type BuildingProps = {
  readonly seed: string
  readonly x: number
  readonly z: number
  readonly width: number
  readonly height: number
  readonly wall: string
  /** 地面の高さ。坂道のカットで下げる。 */
  readonly base?: number
}

/** 窓の模様だけの、簡単な形のビル。 */
export const Building: React.FC<BuildingProps> = ({
  seed,
  x,
  z,
  width,
  height,
  wall,
  base = 0,
}) => (
  <mesh position={[x, base + height / 2, z]}>
    <boxGeometry args={[width, height, width * 0.7]} />
    <meshStandardMaterial
      map={getWindowTexture(
        seed,
        [Math.round(width / 26), Math.round(height / 30)],
        wall,
      )}
      roughness={0.7}
    />
  </mesh>
)
