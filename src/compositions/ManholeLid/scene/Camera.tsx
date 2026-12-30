import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'

type Vector = readonly [number, number, number]

type CameraProps = {
  readonly position: Vector
  readonly target: Vector
  readonly fov: number
  /** 真上や真下を向くカットでは、画面の上にしたい方向を渡す。 */
  readonly up?: Vector
}

/** フレームごとにカメラを置き直す。位置は呼び出し側が useCurrentFrame() から決める。 */
export const Camera: React.FC<CameraProps> = ({
  position,
  target,
  fov,
  up = [0, 1, 0],
}) => {
  const camera = useThree((state) => state.camera)

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    camera.up.set(...up)
    camera.position.set(...position)
    camera.lookAt(...target)
    camera.fov = fov
    camera.near = 0.1
    camera.far = 3000
    camera.updateProjectionMatrix()
  })

  return null
}
