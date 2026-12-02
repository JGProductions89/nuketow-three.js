import * as THREE from 'three'

export interface Blocker { x1: number; x2: number; y0: number; y1: number; z1: number; z2: number }
export interface Platform {
  x1: number; x2: number; z1: number; z2: number
  y: number; ramp?: number; a?: number; b?: number; axis?: 'x' | 'z'; flip?: number
}
export type Anim = (t: number, dt: number) => void

export const blockers: Blocker[] = []
export const platforms: Platform[] = []
export const anims: Anim[] = []

export const clockHands: { grp: THREE.Group; type: 'h' | 'm' }[] = []
export let swingA: THREE.Group | null = null
export let swingB: THREE.Group | null = null
export function setSwings(a: THREE.Group, b: THREE.Group) { swingA = a; swingB = b }

export function addBlocker(x1: number, x2: number, y0: number, y1: number, z1: number, z2: number) {
  blockers.push({ x1, x2, y0, y1, z1, z2 })
}

/* racine du monde : tout objet construit est ajouté ici (nettoyage facile) */
export let root: THREE.Group | null = null
export function beginWorld() {
  root = new THREE.Group()
  root.name = 'world'
  blockers.length = 0
  platforms.length = 0
  anims.length = 0
  clockHands.length = 0
  return root
}

/* cache de géométries réutilisables (réduit drastiquement le nombre d'objets GPU) */
const geoCache = new Map<string, THREE.BufferGeometry>()
export function geoBox(w: number, h: number, d: number): THREE.BufferGeometry {
  const k = `b_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`
  let g = geoCache.get(k)
  if (!g) { g = new THREE.BoxGeometry(w, h, d); geoCache.set(k, g) }
  return g
}
export function geoSphere(r: number, ws = 10, hs = 8): THREE.BufferGeometry {
  const k = `s_${r.toFixed(3)}_${ws}_${hs}`
  let g = geoCache.get(k)
  if (!g) { g = new THREE.SphereGeometry(r, ws, hs); geoCache.set(k, g) }
  return g
}
export function geoCyl(rt: number, rb: number, h: number, seg = 10): THREE.BufferGeometry {
  const k = `c_${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}`
  let g = geoCache.get(k)
  if (!g) { g = new THREE.CylinderGeometry(rt, rb, h, seg); geoCache.set(k, g) }
  return g
}
export function disposeWorld() {
  if (!root) return
  root.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.geometry && !([...geoCache.values()].includes(m.geometry))) m.geometry.dispose()
  })
  root.removeFromParent()
  root = null
}
