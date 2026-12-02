import * as THREE from 'three'
import { blockers, platforms } from './state'

export const EYE = 1.62, R = 0.35, H = 1.7, STEP = 0.45, GRAV = 13, JUMP = 4.7
export const WALK = 4.3, RUN = 8.0
/* limites du site (murs d'enceinte) */
export const BOUNDS = { x: 27.5, z: 19.5 }

export interface PlayerState {
  x: number; z: number; feet: number; vy: number; yaw: number; pitch: number
  grounded: boolean; bobT: number; bobAmp: number; velx: number; velz: number
}

export const player: PlayerState = {
  x: -4.6, z: -12.5, feet: 0, vy: 0, yaw: 3.49, pitch: -0.02,
  grounded: true, bobT: 0, bobAmp: 0, velx: 0, velz: 0,
}

export const key = { f: 0, b: 0, l: 0, r: 0, run: 0 }

/* vitesse de déplacement réglable (molette / touches - +) */
export let speedScale = 1
export function setSpeedScale(v: number) { speedScale = Math.min(2.5, Math.max(0.4, v)) }
export function adjustSpeed(delta: number) { setSpeedScale(speedScale * (1 + delta)) }

export function groundAt(px: number, pz: number, feet: number): number {
  let g = 0
  for (const p of platforms) {
    if (px > p.x1 - 0.3 && px < p.x2 + 0.3 && pz > p.z1 - 0.3 && pz < p.z2 + 0.3) {
      let y = p.y
      if (p.ramp) {
        let t = (p.axis === 'x') ? (px - p.x1) / Math.max(0.001, p.x2 - p.x1)
          : (pz - p.z1) / Math.max(0.001, p.z2 - p.z1)
        if (p.flip) t = 1 - t
        y = p.a! + (p.b! - p.a!) * Math.min(1, Math.max(0, t))
      }
      if (y <= feet + STEP + 0.02 && y > g) g = y
    }
  }
  for (const b of blockers) {
    if (b.y1 <= feet + STEP + 0.001 && b.y1 > g &&
      px > b.x1 - 0.25 && px < b.x2 + 0.25 && pz > b.z1 - 0.25 && pz < b.z2 + 0.25) g = b.y1
  }
  return g
}

export function collide(px: number, pz: number, feet: number): [number, number] {
  let x = px, z = pz
  for (let it = 0; it < 3; it++) {
    let moved = false
    for (const b of blockers) {
      if (b.y1 <= feet + STEP || b.y0 >= feet + H) continue
      const cx = Math.max(b.x1, Math.min(x, b.x2))
      const cz = Math.max(b.z1, Math.min(z, b.z2))
      const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz
      if (d2 > R * R) continue
      moved = true
      if (d2 > 1e-9) { const dd = Math.sqrt(d2), push = (R - dd) / dd; x += dx * push; z += dz * push } else {
        const l = x - b.x1 + R, r = b.x2 - x + R, u = z - b.z1 + R, dn = b.z2 - z + R
        const m = Math.min(l, r, u, dn)
        if (m === l) x = b.x1 - R; else if (m === r) x = b.x2 + R
        else if (m === u) z = b.z1 - R; else z = b.z2 + R
      }
    }
    if (!moved) break
  }
  /* limites du site */
  x = Math.min(BOUNDS.x, Math.max(-BOUNDS.x, x))
  z = Math.min(BOUNDS.z, Math.max(-BOUNDS.z, z))
  return [x, z]
}

export function updatePlayer(dt: number, camera: THREE.PerspectiveCamera) {
  const f = key.f - key.b, r = key.r - key.l
  let tx = 0, tz = 0
  if (f || r) {
    const len = Math.hypot(f, r), nf = f / len, nr = r / len
    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw)
    tx = (-sy) * nf + cy * nr
    tz = (-cy) * nf + (-sy) * nr
  }
  const speed = (key.run ? RUN : WALK) * speedScale
  const acc = 1 - Math.exp(-11 * dt)
  player.velx += (tx * speed - player.velx) * acc
  player.velz += (tz * speed - player.velz) * acc
  if (!f && !r && Math.hypot(player.velx, player.velz) < 0.05) { player.velx = 0; player.velz = 0 }
  const [nx, nz] = collide(player.x + player.velx * dt, player.z + player.velz * dt, player.feet)
  player.x = nx; player.z = nz
  player.vy -= GRAV * dt
  player.feet += player.vy * dt
  const g = groundAt(player.x, player.z, player.feet)
  if (player.feet <= g) { player.feet = g; player.vy = 0; player.grounded = true }
  else if (player.grounded && player.vy <= 0 && player.feet - g < 0.45) { player.feet = g; player.vy = 0 }
  else player.grounded = false
  const sp = Math.hypot(player.velx, player.velz)
  let bobY = 0
  if (player.grounded && sp > 0.6) {
    player.bobT += dt * (key.run ? 11.5 : 7.5)
    player.bobAmp += ((key.run ? 0.05 : 0.028) - player.bobAmp) * Math.min(1, dt * 8)
    bobY = Math.sin(player.bobT) * player.bobAmp
  } else player.bobAmp *= Math.max(0, 1 - dt * 6)
  camera.position.set(player.x, player.feet + EYE + bobY, player.z)
  camera.rotation.y = player.yaw; camera.rotation.x = player.pitch
  const fovT = 75 + ((key.run && (f || r)) ? 7 : 0)
  if (Math.abs(camera.fov - fovT) > 0.1) {
    camera.fov += (fovT - camera.fov) * Math.min(1, dt * 6)
    camera.updateProjectionMatrix()
  }
}

/* transition fluide caméra aérienne -> première personne (Phase 7) */
export interface Transition { active: boolean; t: number; dur: number; fromPos: THREE.Vector3; fromQuat: THREE.Quaternion }
export const transition: Transition = { active: false, t: 0, dur: 1.1, fromPos: new THREE.Vector3(), fromQuat: new THREE.Quaternion() }

export function startTransition(camera: THREE.Camera) {
  transition.active = true; transition.t = 0
  transition.fromPos.copy(camera.position)
  transition.fromQuat.copy(camera.quaternion)
}

const tmpQ = new THREE.Quaternion()
const tmpE = new THREE.Euler()
export function updateTransition(dt: number, camera: THREE.PerspectiveCamera): boolean {
  if (!transition.active) return false
  transition.t += dt / transition.dur
  const k = Math.min(1, transition.t)
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
  tmpE.set(player.pitch, player.yaw, 0, 'YXZ')
  tmpQ.setFromEuler(tmpE)
  const targetPos = new THREE.Vector3(player.x, player.feet + EYE, player.z)
  camera.position.lerpVectors(transition.fromPos, targetPos, e)
  camera.quaternion.slerpQuaternions(transition.fromQuat, tmpQ, e)
  if (k >= 1) transition.active = false
  return true
}

/* clavier (ZQSD + WASD + flèches ; codes physiques => AZERTY ok) */
const keyMap: Record<string, 'f' | 'b' | 'l' | 'r'> = {
  KeyW: 'f', ArrowUp: 'f', KeyZ: 'f', KeyS: 'b', ArrowDown: 'b',
  KeyA: 'l', ArrowLeft: 'l', KeyQ: 'l', KeyD: 'r', ArrowRight: 'r',
}
export function bindKeyboard(onEscape: () => void) {
  const kd = (e: KeyboardEvent) => {
    if (keyMap[e.code] !== undefined) { key[keyMap[e.code]] = 1; e.preventDefault() }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') key.run = 1
    if (e.code === 'Space') {
      e.preventDefault()
      if (player.grounded) { player.vy = JUMP; player.grounded = false }
    }
    if (e.code === 'Minus' || e.code === 'NumpadSubtract') adjustSpeed(-0.15)
    if (e.code === 'Equal' || e.code === 'NumpadAdd') adjustSpeed(0.15)
    if (e.code === 'Escape') onEscape()
  }
  const ku = (e: KeyboardEvent) => {
    if (keyMap[e.code] !== undefined) key[keyMap[e.code]] = 0
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') key.run = 0
  }
  window.addEventListener('keydown', kd)
  window.addEventListener('keyup', ku)
  return () => {
    window.removeEventListener('keydown', kd)
    window.removeEventListener('keyup', ku)
  }
}
