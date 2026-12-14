import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { EffectComposer, SMAA } from '@react-three/postprocessing'
import { HalfFloatType, SRGBColorSpace, type Group } from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { width, depth, height, navy, front, top, side, levelY, levels, pitch, yaw } from './chassis'

export type Props = {
  name: string
  frame: RefObject<HTMLDivElement | null>
  onDraw: (angle: number, tilt: number, spread: number) => void
  onLost: () => void
}
function textureSource(w: number, h: number, body: string) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w * 3 +
    '" height="' +
    h * 3 +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '">' +
    body +
    '</svg>'
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
function Model({ name, frame, onDraw, onLost }: Props) {
  const { invalidate, gl, camera, size } = useThree()
  const sources = useMemo(
    () => [
      textureSource(width, depth, top),
      textureSource(depth, height, side),
      ...levels.map((i) => textureSource(width, height, front(i, name))),
    ],
    [name],
  )
  const textures = useTexture(sources)
  for (const texture of textures) {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
  }
  const group = useRef<Group>(null)
  useEffect(() => {
    camera.zoom = size.width / 640
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, invalidate, size])
  useEffect(() => {
    const root = frame.current!
    const model = group.current!
    const state = { x: 0, y: 0, spread: 0 }
    const draw = () => {
      model.rotation.set(pitch + state.y, yaw + state.x, 0)
      model.children.forEach((unit, i) => (unit.position.y = levelY(i) * (1 + state.spread)))
      onDraw(model.rotation.y, model.rotation.x, state.spread)
      invalidate()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const box = root.getBoundingClientRect()
      gsap.to(state, {
        x: ((e.clientX - box.left) / box.width - 0.5) * 0.28,
        y: ((e.clientY - box.top) / box.height - 0.5) * 0.16,
        duration: 0.5,
        overwrite: 'auto',
        onUpdate: draw,
      })
    }
    const reset = () => {
      gsap.to(state, { x: 0, y: 0, duration: 0.6, overwrite: 'auto', onUpdate: draw })
    }
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', reset)
    gl.domElement.addEventListener('webglcontextlost', onLost)
    gsap.registerPlugin(ScrollTrigger)
    const scroll = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        state.spread = self.progress * 0.32
        draw()
      },
    })
    draw()
    return () => {
      gsap.killTweensOf(state)
      scroll.kill()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
      gl.domElement.removeEventListener('webglcontextlost', onLost)
    }
  }, [frame, gl, group, invalidate, onDraw, onLost])
  return (
    <group ref={group} position={[0, -44, 0]} rotation={[pitch, yaw, 0]}>
      {levels.map((i) => (
        <group key={i} position={[0, levelY(i), 0]}>
          <mesh>
            <boxGeometry args={[width, height, depth]} />
            <meshBasicMaterial color={navy} />
          </mesh>
          <mesh position={[0, 0, depth / 2 + 0.1]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial map={textures[2 + i]} />
          </mesh>
          <mesh position={[0, height / 2 + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width, depth]} />
            <meshBasicMaterial map={textures[0]} />
          </mesh>
          <mesh position={[width / 2 + 0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[depth, height]} />
            <meshBasicMaterial map={textures[1]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
export default function Scene(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 900], near: 1, far: 1800 }}
      frameloop="demand"
      flat
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true }}
    >
      <Model {...props} />
      <EffectComposer frameBufferType={HalfFloatType} multisampling={0}>
        <SMAA />
      </EffectComposer>
    </Canvas>
  )
}
