import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import { buildWorld } from '../game/world0'
import { anims, clockHands } from '../game/state'
import {
  player, key, updatePlayer, updateTransition, startTransition, transition,
  bindKeyboard, adjustSpeed, EYE,
} from '../game/player'

export type Mode = 'menu' | 'aerial' | 'fps'

interface SceneProps {
  mode: Mode
  onEnterFps: () => void
}

function WorldContent({ mode }: { mode: Mode }) {
  const world = useMemo(() => buildWorld(), [])
  return <primitive object={world} />
}

function Lighting() {
  const sunRef = useRef<THREE.DirectionalLight>(null)
  const { gl, scene } = useThree()

  /* environnement : PMREM généré depuis le ciel (réflexions PBR cohérentes) */
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const envScene = new THREE.Scene()
    const skyGeo = new THREE.SphereGeometry(500, 32, 16)
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        top: { value: new THREE.Color(0x7da6d9) },
        mid: { value: new THREE.Color(0xd6dce2) },
        bot: { value: new THREE.Color(0xc9b98a) },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 bot;
        void main(){
          float h=vDir.y;
          vec3 col = h>0.0 ? mix(mid,top,pow(h,0.55)) : mix(mid,bot,pow(-h,0.7));
          gl_FragColor=vec4(col,1.0);
        }`,
    })
    envScene.add(new THREE.Mesh(skyGeo, skyMat))
    const rt = pmrem.fromScene(envScene, 0.04)
    scene.environment = rt.texture
    pmrem.dispose()
    skyGeo.dispose(); skyMat.dispose()
    return () => { rt.dispose(); scene.environment = null }
  }, [gl, scene])

  return (
    <>
      <hemisphereLight args={[0xbdd4ec, 0x8a7a55, 0.55]} />
      <directionalLight
        ref={sunRef}
        position={[42, 58, 24]}
        intensity={2.6}
        color={0xfff0d8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-camera-near={20}
        shadow-camera-far={220}
        shadow-bias={-0.00035}
        shadow-normalBias={0.5}
      />
      <fog attach="fog" args={[0xd6dce2, 90, 430]} />
      <Sky distance={4500} sunPosition={[42, 58, 24]} turbidity={5} rayleigh={1.2} mieCoefficient={0.006} mieDirectionalG={0.85} />
    </>
  )
}

function PlayerRig({ mode, onEnterFps }: SceneProps) {
  const { camera, gl } = useThree()
  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    const dom = gl.domElement
    const md = (e: MouseEvent) => {
      if (modeRef.current !== 'fps' || document.pointerLockElement !== dom) return
      player.yaw -= e.movementX * 0.0022
      player.pitch -= e.movementY * 0.0022
      player.pitch = Math.max(-1.52, Math.min(1.52, player.pitch))
    }
    const wheel = (e: WheelEvent) => {
      if (modeRef.current === 'fps') { e.preventDefault(); adjustSpeed(e.deltaY > 0 ? -0.08 : 0.08) }
    }
    window.addEventListener('mousemove', md)
    dom.addEventListener('wheel', wheel, { passive: false })
    const unbind = bindKeyboard(() => { /* Échap géré par pointerlock */ })
    return () => {
      window.removeEventListener('mousemove', md)
      dom.removeEventListener('wheel', wheel)
      unbind()
    }
  }, [gl])

  useEffect(() => {
    if (mode === 'fps') {
      camera.rotation.order = 'YXZ'
      startTransition(camera)
      gl.domElement.requestPointerLock?.()
    }
  }, [mode, camera, gl])

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const t = state.clock.elapsedTime
    if (modeRef.current === 'aerial') {
      const a = t * 0.09
      camera.position.set(Math.cos(a) * 31, 15, Math.sin(a) * 31)
      camera.lookAt(0, 1.5, 0)
    } else if (modeRef.current === 'fps') {
      const cam = camera as THREE.PerspectiveCamera
      if (!updateTransition(dt, cam)) updatePlayer(dt, cam)
    } else {
      const a = t * 0.05
      camera.position.set(Math.cos(a) * 38, 19, Math.sin(a) * 38)
      camera.lookAt(0, 2, 0)
    }
    for (const a of anims) a(t, dt)
    void clockHands
  })
  return null
}

export default function Scene({ mode, onEnterFps }: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 75, near: 0.08, far: 900, position: [38, 19, 0] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl, scene, camera }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace
        scene.rotation.x = 0
        camera.rotation.order = 'YXZ'
        /* poignée debug */
        ;(window as unknown as Record<string, unknown>).__nk = {
          player, key, camera, renderer: gl, scene,
          teleport: (x: number, z: number, yaw = 0) => { player.x = x; player.z = z; player.yaw = yaw; player.feet = 0; player.vy = 0 },
          skipTransition: () => { transition.active = false },
        }
      }}
    >
      <Lighting />
      <WorldContent mode={mode} />
      <PlayerRig mode={mode} onEnterFps={onEnterFps} />
    </Canvas>
  )
}

export { EYE }
