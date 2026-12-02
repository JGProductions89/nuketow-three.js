import * as THREE from 'three'
import { geoBox, addBlocker, platforms, root as ROOT, blockers } from './state'
import { M } from './materials'
import type { Blocker, Platform } from './state'

export function freeze(m: THREE.Object3D) { m.matrixAutoUpdate = false; m.updateMatrix() }

export function solid(x1: number, x2: number, y0: number, y1: number, z1: number, z2: number, material: THREE.Material | THREE.Material[] | null, o: { cast?: boolean; recv?: boolean; col?: boolean; plat?: boolean } = {}): THREE.Mesh | null {
  let m: THREE.Mesh | null = null
  if (material !== null && ROOT) {
    m = new THREE.Mesh(geoBox(x2 - x1, y1 - y0, z2 - z1), material)
    m.position.set((x1 + x2) / 2, (y0 + y1) / 2, (z1 + z2) / 2)
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false
    ROOT.add(m); freeze(m)
  }
  if (o.col !== false) addBlocker(x1, x2, y0, y1, z1, z2)
  if (o.plat) platforms.push({ x1, x2, z1, z2, y: y1 })
  return m
}

export function plat(x1: number, x2: number, z1: number, z2: number, y: number) {
  platforms.push({ x1, x2, z1, z2, y })
}
export function platRamp(x1: number, x2: number, z1: number, z2: number, a: number, b: number, axis: 'x' | 'z') {
  platforms.push({ x1, x2, z1, z2, y: a, ramp: 1, a, b, axis })
}

/* --- cadres de groupes (rotation 0 ou π uniquement) --- */
let FRM = { cx: 0, cz: 0, rot: 0 }
let G: THREE.Group | null = null

export function gBegin(cx: number, cz: number, rot: number) {
  FRM = { cx, cz, rot }
  G = new THREE.Group(); G.position.set(cx, 0, cz); G.rotation.y = rot
  ROOT?.add(G)
}
export function gEnd() { FRM = { cx: 0, cz: 0, rot: 0 }; G = null }
export function curGroup(): THREE.Group | null { return G }

function wRect(lx1: number, lx2: number, lz1: number, lz2: number): [number, number, number, number] {
  if (FRM.rot) return [FRM.cx - lx2, FRM.cx - lx1, FRM.cz - lz2, FRM.cz - lz1]
  return [FRM.cx + lx1, FRM.cx + lx2, FRM.cz + lz1, FRM.cz + lz2]
}

export function gSolid(lx1: number, lx2: number, y0: number, y1: number, lz1: number, lz2: number, material: THREE.Material | THREE.Material[] | null, o: { cast?: boolean; recv?: boolean; col?: boolean; plat?: boolean } = {}): THREE.Mesh | null {
  const [X1, X2, Z1, Z2] = wRect(lx1, lx2, lz1, lz2)
  let m: THREE.Mesh | null = null
  if (material !== null && G) {
    m = new THREE.Mesh(geoBox(lx2 - lx1, y1 - y0, lz2 - lz1), material)
    m.position.set((lx1 + lx2) / 2, (y0 + y1) / 2, (lz1 + lz2) / 2)
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false
    G.add(m); freeze(m)
  }
  if (o.col !== false) addBlocker(X1, X2, y0, y1, Z1, Z2)
  if (o.plat) platforms.push({ x1: X1, x2: X2, z1: Z1, z2: Z2, y: y1 })
  return m
}
export function gPlat(lx1: number, lx2: number, lz1: number, lz2: number, y: number) {
  const [X1, X2, Z1, Z2] = wRect(lx1, lx2, lz1, lz2)
  platforms.push({ x1: X1, x2: X2, z1: Z1, z2: Z2, y })
}
export function gBlock(lx1: number, lx2: number, y0: number, y1: number, lz1: number, lz2: number) {
  const [X1, X2, Z1, Z2] = wRect(lx1, lx2, lz1, lz2)
  addBlocker(X1, X2, y0, y1, Z1, Z2)
}
export function gMesh(w: number, h: number, d: number, material: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(geoBox(w, h, d), material)
  m.castShadow = true; m.receiveShadow = true
  G?.add(m)
  return m
}
export function gGlass(lx1: number, lx2: number, y0: number, y1: number, lz1: number, lz2: number) {
  const m = new THREE.Mesh(geoBox(lx2 - lx1, y1 - y0, lz2 - lz1), M.glass)
  m.position.set((lx1 + lx2) / 2, (y0 + y1) / 2, (lz1 + lz2) / 2)
  G?.add(m); freeze(m)
  gBlock(lx1, lx2, y0, y1, lz1, lz2)
}

/* pignon triangulaire (façade sous toit) */
export function gableMesh(x1: number, x2: number, z1: number, z2: number, yb: number, yt: number, material: THREE.Material) {
  const g = new THREE.BufferGeometry()
  const v = new Float32Array([
    x1, yb, z1, x1, yt, (z1 + z2) / 2, x1, yb, z2,
    x2, yb, z1, x2, yb, z2, x2, yt, (z1 + z2) / 2,
  ])
  g.setAttribute('position', new THREE.BufferAttribute(v, 3))
  g.computeVertexNormals()
  const m = new THREE.Mesh(g, material)
  m.castShadow = true; m.receiveShadow = true
  m.matrixAutoUpdate = false; m.updateMatrix()
  G?.add(m)
  return m
}

/* ============================================================
   MURS À OUVERTURES : segments 's' solide / 'd' porte / 'w' fenêtre
   Encadrements, appuis de fenêtres et linteaux inclus (Phase 1)
============================================================ */
export function wallRun(axis: 'x' | 'z', fixed: number, a1: number, a2: number, y0: number, y1: number, segs: [string, number][], th: number, mats: THREE.Material | { out: THREE.Material; in: THREE.Material; outer: number }, o: { doorH?: number; shut?: THREE.Material } = {}) {
  let outM = mats as THREE.Material, inM = mats as THREE.Material
  let matArr: THREE.Material[] | null = null
  const outerSign = (mats as { outer?: number }).outer ?? 1
  if ((mats as { out?: THREE.Material }).out) {
    const mm = mats as { out: THREE.Material; in: THREE.Material }
    outM = mm.out; inM = mm.in
    if (axis === 'x') matArr = outerSign > 0 ? [outM, inM, M.trim, M.trim, inM, inM] : [inM, outM, M.trim, M.trim, inM, inM]
    else matArr = outerSign > 0 ? [inM, inM, M.trim, M.trim, outM, inM] : [inM, inM, M.trim, M.trim, inM, outM]
  }
  let c = a1
  for (const seg of segs) {
    const t = seg[0], wseg = seg[1], s1 = c, s2 = c + wseg; c = s2
    const piece = (yy0: number, yy1: number, mm?: THREE.Material) => {
      if (yy1 - yy0 < 0.015) return null
      return axis === 'x'
        ? gSolid(fixed - th / 2, fixed + th / 2, yy0, yy1, s1, s2, mm || matArr || outM, { recv: true })
        : gSolid(s1, s2, yy0, yy1, fixed - th / 2, fixed + th / 2, mm || matArr || outM, { recv: true })
    }
    if (t === 's') piece(y0, y1)
    else if (t === 'd') {
      const dh = o.doorH || 2.06
      piece(y0 + dh, y1)
      const j = 0.07
      if (axis === 'x') {
        gMesh(th + 0.06, dh, j, M.trim).position.set(fixed, y0 + dh / 2, s1 + j / 2)
        gMesh(th + 0.06, dh, j, M.trim).position.set(fixed, y0 + dh / 2, s2 - j / 2)
        gMesh(th + 0.06, j, wseg, M.trim).position.set(fixed, y0 + dh - j / 2, (s1 + s2) / 2)
      } else {
        gMesh(j, dh, th + 0.06, M.trim).position.set(s1 + j / 2, y0 + dh / 2, fixed)
        gMesh(j, dh, th + 0.06, M.trim).position.set(s2 - j / 2, y0 + dh / 2, fixed)
        gMesh(wseg, j, th + 0.06, M.trim).position.set((s1 + s2) / 2, y0 + dh - j / 2, fixed)
      }
    } else if (t === 'w') {
      const sll = y0 + 0.95, wt = Math.min(y0 + 2.15, y1)
      piece(y0, sll); piece(wt, y1)
      gGlass(axis === 'x' ? fixed - 0.02 : s1, axis === 'x' ? fixed + 0.02 : s2, sll, wt,
        axis === 'x' ? s1 : fixed - 0.02, axis === 'x' ? s2 : fixed + 0.02)
      const fw = 0.07, fd = th + 0.08
      if (axis === 'x') {
        gMesh(fd, wt - sll, fw, M.trim).position.set(fixed, sll + fw / 2, s1)
        gMesh(fd, wt - sll, fw, M.trim).position.set(fixed, wt - fw / 2, s2)
        gMesh(fd, wt - sll, fw, M.trim).position.set(fixed, (sll + wt) / 2, (s1 + s2) / 2)
        gMesh(fd, wseg, 0.1, M.trim).position.set(fixed, sll + 0.05, (s1 + s2) / 2)
        if (o.shut) {
          gMesh(0.06, 1.32, 0.5, o.shut).position.set(fixed, (sll + wt) / 2, s1 - 0.28)
          gMesh(0.06, 1.32, 0.5, o.shut).position.set(fixed, (sll + wt) / 2, s2 + 0.28)
        }
      } else {
        gMesh(fw, wt - sll, fd, M.trim).position.set(s1, (sll + wt) / 2, fixed)
        gMesh(fw, wt - sll, fd, M.trim).position.set(s2, (sll + wt) / 2, fixed)
        gMesh(fw, wt - sll, fd, M.trim).position.set((s1 + s2) / 2, (sll + wt) / 2, fixed)
        gMesh(wseg, 0.1, fd, M.trim).position.set((s1 + s2) / 2, sll + 0.05, fixed)
        if (o.shut) {
          gMesh(0.5, 1.32, 0.06, o.shut).position.set(s1 - 0.28, (sll + wt) / 2, fixed)
          gMesh(0.5, 1.32, 0.06, o.shut).position.set(s2 + 0.28, (sll + wt) / 2, fixed)
        }
      }
    }
  }
}

/* panneau de porte ouvert (visuel, sans collider) */
export function doorPanelG(hingeX: number, fixedZ: number, wide: number, tall: number, material: THREE.Material, angle: number, axis: 'x' | 'z') {
  const p = new THREE.Mesh(geoBox(wide, tall, 0.06), material)
  p.castShadow = true
  const piv = new THREE.Group()
  if (axis === 'x') { piv.position.set(hingeX, 0, fixedZ); p.position.set(wide / 2, tall / 2, 0) }
  else { piv.position.set(fixedZ, 0, hingeX); p.rotation.y = Math.PI / 2; p.position.set(wide / 2, tall / 2, 0) }
  piv.rotation.y = angle; piv.add(p); G?.add(piv)
  return piv
}

/* plan horizontal (sol, route, tapis de pierre) */
export function plane(x1: number, x2: number, z1: number, z2: number, material: THREE.MeshStandardMaterial, y: number, rx = 1, rz = 1, cast = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), material)
  m.rotation.x = -Math.PI / 2
  m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2)
  if (material.map) {
    material.map = material.map.clone()
    material.map.needsUpdate = true
    material.map.repeat.set(rx, rz)
  }
  m.receiveShadow = true; m.castShadow = cast
  ROOT?.add(m); freeze(m)
  return m
}

export { blockers as _blockers, platforms as _platforms }
export type { Blocker, Platform }
