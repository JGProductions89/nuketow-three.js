import * as THREE from 'three'
import { M } from './materials'
import { TEX } from './textures'
import { solid, plane, freeze, plat } from './builders'
import {
  geoBox, geoCyl, geoSphere, addBlocker, root as ROOT, anims,
  clockHands, setSwings,
} from './state'
import { curtainA, curtainB } from './furniture'

/* ============================================================
   BUS SCOLAIRE — vitrages, roues à jantes, phares, rétros (Phase 4)
============================================================ */
export function buildBus() {
  const cx = 0.2, cz = -2.6
  const g = new THREE.Group(); g.position.set(cx, 0, cz); ROOT?.add(g)
  const BX1 = -1.05, BX2 = 1.45, BZ1 = -9.75, BZ2 = 0.75
  const bx = (x1: number, x2: number, y1: number, y2: number, z1: number, z2: number, m: THREE.Material, cast = true) => {
    const b = new THREE.Mesh(geoBox(x2 - x1, y2 - y1, z2 - z1), m)
    b.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2)
    b.castShadow = cast; b.receiveShadow = true; g.add(b); return b
  }
  bx(-1.05, 1.45, 0.5, 0.62, BZ1, BZ2, M.wFloor)
  bx(-1.02, -0.95, 0.62, 1.25, BZ1, -2.9, M.bus)
  bx(-1.02, -0.95, 0.62, 1.25, -1.5, BZ2, M.bus)
  bx(0.95, 1.02, 0.62, 1.25, BZ1, BZ2, M.bus)
  bx(-1.05, 1.45, 0.62, 1.25, BZ1, BZ1 + 0.15, M.bus)
  bx(-1.05, 1.45, 0.62, 1.25, BZ2 - 0.15, BZ2, M.bus)
  bx(-1.05, 1.45, 0.62, 1.3, BZ1 - 0.85, BZ1, M.bus)
  const pz = [BZ1 + 0.3, BZ1 + 1.5, BZ1 + 2.7, BZ1 + 3.9, BZ1 + 5.1, BZ1 + 6.3, BZ1 + 7.5, BZ2 - 0.3]
  for (let i = 0; i < pz.length - 1; i++) {
    bx(-1.0, -0.97, 1.25, 2.0, pz[i], pz[i + 1], M.glass, false)
    bx(0.97, 1.0, 1.25, 2.0, pz[i], pz[i + 1], M.glass, false)
  }
  for (const z of pz) { bx(-1.02, -0.95, 1.25, 2.05, z - 0.06, z + 0.06, M.bus); bx(0.95, 1.02, 1.25, 2.05, z - 0.06, z + 0.06, M.bus) }
  bx(-1.02, -0.95, 1.25, 2.0, -2.9, -1.5, M.glass, false)
  bx(-1.05, 1.45, 1.25, 2.0, BZ1 + 0.15, BZ1 + 0.35, M.glassDark, false)
  bx(-1.05, 1.45, 1.25, 2.0, BZ2 - 0.35, BZ2 - 0.15, M.glassDark, false)
  bx(-1.05, 1.45, 2.0, 2.55, BZ1, BZ2, M.bus)
  bx(-1.12, 1.52, 2.55, 2.67, BZ1, BZ2, M.white)
  bx(-0.5, 0.5, 2.67, 2.85, BZ1 + 0.1, BZ1 + 0.9, M.dark)
  /* banquettes */
  const seatRow = (z: number) => {
    bx(-0.88, -0.22, 0.62, 1.0, z, z + 0.42, M.seatBrown)
    bx(-0.88, -0.22, 1.0, 1.42, z + 0.02, z + 0.1, M.seatBrown)
    bx(0.22, 0.88, 0.62, 1.0, z, z + 0.42, M.seatBrown)
    bx(0.22, 0.88, 1.0, 1.42, z + 0.02, z + 0.1, M.seatBrown)
  }
  seatRow(-6.9); seatRow(-5.7); seatRow(-4.5); seatRow(-3.3)
  bx(-0.88, -0.22, 0.62, 1.0, -8.4, -7.98, M.seatBrown)
  bx(-0.88, -0.22, 1.0, 1.4, -8.38, -8.3, M.seatBrown)
  const wheelT = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 8, 16), M.dark)
  wheelT.position.set(-0.55, 1.25, -8.15); wheelT.rotation.y = Math.PI / 2.3; g.add(wheelT)
  /* roues : pneu + jante */
  for (const wz of [-8.3, -1.6, -0.2]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(geoCyl(0.48, 0.48, 0.24, 16), M.tire)
    w.rotation.z = Math.PI / 2; w.position.set(s * 0.86, 0.48, wz); w.castShadow = true; g.add(w)
    const hub = new THREE.Mesh(geoCyl(0.2, 0.2, 0.26, 12), M.metal)
    hub.rotation.z = Math.PI / 2; hub.position.set(s * 0.86, 0.48, wz); g.add(hub)
  }
  /* phares / feux */
  bx(-0.95, -0.75, 0.85, 1.0, BZ1 - 0.87, BZ1 - 0.85, M.headlight, false)
  bx(0.75, 0.95, 0.85, 1.0, BZ1 - 0.87, BZ1 - 0.85, M.headlight, false)
  bx(-0.95, -0.75, 0.85, 1.0, BZ2 + 0.85, BZ2 + 0.87, M.taillight, false)
  bx(0.75, 0.95, 0.85, 1.0, BZ2 + 0.85, BZ2 + 0.87, M.taillight, false)
  /* rétroviseurs + pare-chocs */
  for (const s of [-1, 1]) {
    bx(s * 1.05 - 0.04, s * 1.05 + 0.04, 1.9, 2.2, BZ1 + 0.1, BZ1 + 0.18, M.dark, false)
    bx(s * 1.12, s * 1.05, 2.1, 2.2, BZ1 + 0.08, BZ1 + 0.2, M.glassDark, false)
  }
  bx(-1.08, 1.48, 0.35, 0.52, BZ1 - 0.9, BZ1 - 0.82, M.steel, false)
  bx(-1.08, 1.48, 0.35, 0.52, BZ2 + 0.82, BZ2 + 0.9, M.steel, false)
  /* colliders + plateformes */
  addBlocker(cx + BX1, cx + BX1 + 0.1, 0.62, 2.0, cz + BZ1, cz + BZ2)
  addBlocker(cx + BX2 - 0.1, cx + BX2, 0.62, 2.0, cz + BZ1, cz + BZ2)
  addBlocker(cx + BX1, cx + BX2, 0.62, 2.55, cz + BZ1, cz + BZ1 + 0.35)
  addBlocker(cx + BX1, cx + BX2, 0.62, 2.55, cz + BZ2 - 0.35, cz + BZ2)
  plat(cx - 0.95, cx + 0.95, cz + BZ1 + 0.35, cz + BZ2 - 0.35, 0.62)
  solid(cx - 1.95, cx - 1.02, 0, 0.31, cz - 2.9, cz - 1.5, M.steel, { plat: true })
}

/* ============================================================
   TOUR HORLOGE (sud)
============================================================ */
export function buildTower() {
  solid(-2.75, 2.75, 0, 0.15, 12.75, 18.25, M.concrete, { plat: true })
  solid(-2.5, -2.0, 0.15, 8, 13, 18, M.brick)
  solid(2.0, 2.5, 0.15, 8, 13, 18, M.brick)
  solid(-2.0, 2.0, 0.15, 8, 17.75, 18, M.brick)
  solid(-2.0, -0.6, 0.15, 8, 13, 13.25, M.brick)
  solid(0.6, 2.0, 0.15, 8, 13, 13.25, M.brick)
  solid(-0.6, 0.6, 2.2, 8, 13, 13.25, M.brick)
  solid(-2.36, -2.14, 4.2, 5.2, 15.1, 15.9, M.glassDark, { cast: false })
  solid(2.14, 2.36, 4.2, 5.2, 15.1, 15.9, M.glassDark, { cast: false })
  solid(-2.8, 2.8, 8, 10.5, 12.7, 18.3, M.brick)
  solid(-2.95, 2.95, 10.5, 10.85, 12.55, 18.45, M.concrete)
  const faceG = new THREE.CircleGeometry(1.05, 28)
  for (const [zz, rotY] of [[12.68, Math.PI], [18.32, 0]] as const) {
    const f = new THREE.Mesh(faceG, M.clock)
    f.position.set(0, 9.25, zz); f.rotation.y = rotY; ROOT?.add(f); freeze(f)
    const mk = (len: number, wid: number, off: number) => {
      const p = new THREE.Group(); p.position.set(0, 9.25, zz + (rotY === 0 ? -0.03 : 0.03))
      p.rotation.y = rotY
      const h = new THREE.Mesh(geoBox(wid, len, 0.02), M.dark)
      h.position.y = off; p.add(h); ROOT?.add(p)
      return p
    }
    clockHands.push({ grp: mk(0.55, 0.09, 0.24), type: 'h' })
    clockHands.push({ grp: mk(0.85, 0.06, 0.37), type: 'm' })
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.9, 4), M.roofD)
  roof.position.set(0, 12.35, 15.5); roof.rotation.y = Math.PI / 4; roof.castShadow = true
  ROOT?.add(roof); freeze(roof)
  const pl = new THREE.PointLight(0xffd9a0, 10, 10, 2); pl.position.set(0, 4, 15.5); ROOT?.add(pl)
}

/* ============================================================
   BUNKER D'OBSERVATION (nord)
============================================================ */
export function buildBunker() {
  solid(-3.5, 3.5, 0, 0.08, -18, -13, M.concrete, { plat: true })
  solid(-3.5, -3.1, 0.08, 2.8, -18, -13, M.concrete)
  solid(3.1, 3.5, 0.08, 2.8, -18, -13, M.concrete)
  solid(-3.1, 3.1, 0.08, 2.8, -18, -17.75, M.concrete)
  solid(-3.1, -0.55, 0.08, 2.8, -13.25, -13, M.concrete)
  solid(0.55, 3.1, 0.08, 2.8, -13.25, -13, M.concrete)
  solid(-0.55, 0.55, 2.1, 2.8, -13.25, -13, M.concrete)
  solid(-3.9, 3.9, 2.8, 3.3, -18.4, -12.6, M.concrete)
  solid(-1.8, -0.9, 3.3, 3.75, -16.6, -15.8, M.concrete)
  solid(1.0, 1.9, 3.3, 3.75, -17.0, -16.2, M.concrete)
  solid(-2.9, -2.0, 0.08, 1.0, -17.6, -16.8, M.woodDark)
  solid(-2.75, -2.15, 1.0, 1.35, -17.5, -17.0, M.dark)
  solid(-1.4, -0.7, 0.08, 0.5, -17.5, -16.9, M.woodDark, { cast: false })
  const pl = new THREE.PointLight(0xffe6b8, 8, 8, 2); pl.position.set(0, 2.2, -15.5); ROOT?.add(pl)
  solid(3.0, 3.14, 3.3, 10.3, -17.7, -17.56, M.steel)
  solid(2.6, 3.55, 8.6, 8.72, -17.65, -17.6, M.steel, { cast: false })
  solid(2.7, 3.45, 9.3, 9.42, -17.65, -17.6, M.steel, { cast: false })
  const bc = new THREE.Mesh(geoSphere(0.12, 10, 8), M.beacon)
  bc.position.set(3.07, 10.4, -17.63); ROOT?.add(bc); freeze(bc)
  const bagGeo = new THREE.CapsuleGeometry(0.16, 0.42, 4, 8)
  const bagRows = (x1: number, x2: number) => {
    for (let r = 0; r < 3; r++) {
      const n = Math.floor((x2 - x1) / 0.5)
      for (let i = 0; i < n; i++) {
        const b = new THREE.Mesh(bagGeo, M.khaki)
        b.rotation.set(Math.PI / 2, 0, (Math.random() - 0.5) * 0.4)
        b.position.set(x1 + 0.3 + i * 0.5, 0.18 + r * 0.3, -12.55 + (Math.random() - 0.5) * 0.12)
        b.castShadow = true; ROOT?.add(b); freeze(b)
      }
    }
    addBlocker(x1, x2, 0, 1.05, -12.75, -12.35)
  }
  bagRows(-2.3, -0.7); bagRows(0.7, 2.3)
  solid(2.4, 3.1, 0, 0.7, -12.9, -12.2, M.woodDark)
  solid(2.45, 3.05, 0.7, 1.3, -12.85, -12.3, M.woodDark)
  solid(1.6, 2.3, 0, 0.7, -12.95, -12.25, M.woodDark)
  const bar = new THREE.Mesh(geoCyl(0.35, 0.35, 0.95, 14), M.olive)
  bar.position.set(-2.7, 0.48, -12.6); bar.castShadow = true; ROOT?.add(bar); freeze(bar)
  const bar2 = new THREE.Mesh(geoCyl(0.35, 0.35, 0.95, 14), M.redFaded)
  bar2.position.set(-1.95, 0.48, -12.75); bar2.castShadow = true; ROOT?.add(bar2); freeze(bar2)
}

/* ============================================================
   CAMIONNETTE (ouest) — vitres, rétros, phares (Phase 4)
============================================================ */
export function buildTruck() {
  const cx = -2.05, cz = 7.0
  const g = new THREE.Group(); g.position.set(cx, 0, cz); ROOT?.add(g)
  const bx = (x1: number, x2: number, y1: number, y2: number, z1: number, z2: number, m: THREE.Material, cast = true) => {
    const b = new THREE.Mesh(geoBox(x2 - x1, y2 - y1, z2 - z1), m)
    b.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2)
    b.castShadow = cast; b.receiveShadow = true; g.add(b); return b
  }
  bx(-0.95, 0.95, 0.35, 1.0, -2.8, 0.6, M.redFaded)
  bx(-0.85, 0.85, 1.0, 1.5, -2.7, -1.6, M.redFaded)
  bx(-0.87, 0.87, 1.0, 1.42, -2.68, -1.62, M.glassDark)
  bx(-0.95, 0.95, 0.85, 1.15, 0.6, 2.8, M.redFaded)
  bx(-0.95, -0.8, 0.85, 1.15, 0.6, 2.8, M.redFaded)
  bx(0.8, 0.95, 0.85, 1.15, 0.6, 2.8, M.redFaded)
  bx(-0.95, 0.95, 0.85, 1.15, 2.7, 2.8, M.redFaded)
  bx(-0.9, 0.9, 0.3, 0.5, 0.6, 2.7, M.dark)
  bx(-1.0, 1.0, 0.18, 0.35, -2.85, -2.75, M.steel)
  bx(-1.0, 1.0, 0.18, 0.35, 2.75, 2.85, M.steel)
  bx(-0.72, -0.5, 0.85, 0.98, -2.83, -2.79, M.headlight, false)
  bx(0.5, 0.72, 0.85, 0.98, -2.83, -2.79, M.headlight, false)
  bx(-0.72, -0.5, 0.85, 0.98, 2.79, 2.83, M.taillight, false)
  bx(0.5, 0.72, 0.85, 0.98, 2.79, 2.83, M.taillight, false)
  for (const s of [-1, 1]) {
    bx(s * 0.9, s * 1.02, 1.35, 1.5, -2.6, -2.5, M.dark, false)
    bx(s * 1.0, s * 0.94, 1.25, 1.42, -2.62, -2.48, M.glassDark, false)
  }
  for (const wz of [-2.0, 1.9]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(geoCyl(0.36, 0.36, 0.24, 14), M.tire)
    w.rotation.z = Math.PI / 2; w.position.set(s * 0.88, 0.36, wz); g.add(w)
    const hub = new THREE.Mesh(geoCyl(0.15, 0.15, 0.26, 10), M.metal)
    hub.rotation.z = Math.PI / 2; hub.position.set(s * 0.88, 0.36, wz); g.add(hub)
  }
  addBlocker(cx - 1.05, cx + 1.05, 0, 1.55, cz - 2.9, cz + 2.9)
}

/* ============================================================
   VOITURE DU GARAGE — carrosserie détaillée (Phase 4)
============================================================ */
export function buildCar(cx: number, cz: number, rot: number, len: number, wid: number, color: number) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = rot; ROOT?.add(g)
  const bm = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.5, envMapIntensity: 1.2 })
  const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(geoBox(w, h, d), m)
    b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b
  }
  bx(len, 0.5, wid, bm, 0, 0.6, 0)
  bx(len * 0.5, 0.55, wid * 0.92, bm, -len * 0.06, 1.1, 0)
  bx(len * 0.52, 0.34, wid * 0.94, M.glassDark, -len * 0.06, 1.12, 0)
  /* capot incliné + coffre */
  const hood = bx(len * 0.3, 0.08, wid * 0.94, bm, len * 0.33, 0.87, 0); hood.rotation.z = -0.06
  /* roues : pneu + jante + enjoliveur */
  for (const [sx, sz] of [[1, -1], [1, 1], [-1, -1], [-1, 1]] as const) {
    const wh = new THREE.Mesh(geoCyl(0.32, 0.32, 0.22, 14), M.tire)
    wh.rotation.x = Math.PI / 2; wh.position.set(sx * len * 0.32, 0.32, sz * (wid / 2 - 0.05)); g.add(wh)
    const rim = new THREE.Mesh(geoCyl(0.17, 0.17, 0.24, 10), M.metal)
    rim.rotation.x = Math.PI / 2; rim.position.set(sx * len * 0.32, 0.32, sz * (wid / 2 - 0.05)); g.add(rim)
  }
  /* phares, feux, pare-chocs, rétros, poignées */
  bx(0.14, 0.12, 0.3, M.headlight, len / 2 - 0.02, 0.78, wid * 0.32)
  bx(0.14, 0.12, 0.3, M.headlight, len / 2 - 0.02, 0.78, -wid * 0.32)
  bx(0.1, 0.12, 0.3, M.taillight, -len / 2 + 0.02, 0.78, wid * 0.32)
  bx(0.1, 0.12, 0.3, M.taillight, -len / 2 + 0.02, 0.78, -wid * 0.32)
  bx(0.18, 0.14, wid * 0.96, M.steel, len / 2 - 0.04, 0.42, 0)
  bx(0.18, 0.14, wid * 0.96, M.steel, -len / 2 + 0.04, 0.42, 0)
  for (const s of [-1, 1]) {
    bx(0.05, 0.1, 0.12, M.dark, len * 0.16, 1.06, s * (wid / 2 + 0.06))
    bx(0.05, 0.05, 0.18, bm, len * 0.2, 0.86, s * (wid / 2 + 0.01))
  }
  const c = Math.abs(Math.cos(rot)), s2 = Math.abs(Math.sin(rot))
  const hx = (len / 2) * c + (wid / 2) * s2, hz = (len / 2) * s2 + (wid / 2) * c
  addBlocker(cx - hx, cx + hx, 0, 1.45, cz - hz, cz + hz)
}

/* ============================================================
   MANNEQUINS articulés (géométries partagées)
============================================================ */
const DG = {
  torso: new THREE.CapsuleGeometry(0.19, 0.42, 4, 10),
  pelvis: new THREE.CapsuleGeometry(0.16, 0.12, 4, 10),
  head: new THREE.SphereGeometry(0.11, 12, 10),
  neck: new THREE.CylinderGeometry(0.05, 0.05, 0.09, 8),
  upArm: new THREE.CapsuleGeometry(0.055, 0.26, 4, 8),
  loArm: new THREE.CapsuleGeometry(0.05, 0.24, 4, 8),
  hand: new THREE.SphereGeometry(0.06, 8, 8),
  thigh: new THREE.CapsuleGeometry(0.075, 0.34, 4, 8),
  calf: new THREE.CapsuleGeometry(0.06, 0.32, 4, 8),
  foot: new THREE.BoxGeometry(0.09, 0.07, 0.24),
}
interface Pose { [k: string]: number[] | number | undefined }
const POSES: Record<string, Pose> = {
  stand: { aL: [0.08, 0.12], aR: [0.08, -0.12], eL: 0.15, eR: -0.15, lL: [0.03], lR: [-0.03] },
  wave: { aL: [0.08, 0.12], aR: [0, 0.15], eL: 0.15, eR: -0.3, armRz: -2.6, lL: [0.03], lR: [-0.03] },
  armsOut: { aL: [0, 1.35], aR: [0, -1.35], eL: 0, eR: 0, lL: [0.03], lR: [-0.03] },
  armsUp: { aL: [0, 2.6], aR: [0, -2.6], eL: 0.2, eR: -0.2, lL: [0.03], lR: [-0.03] },
  sit: { aL: [0.3, 0.15], aR: [0.3, -0.15], eL: 0.4, eR: -0.4, lL: [-1.5], lR: [-1.5], knL: 1.5, knR: 1.5, dy: -0.43 },
}
function makeMannequin(poseName: string) {
  const p = POSES[poseName] || POSES.stand
  const g = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m
  }
  add(DG.torso, M.dummy, 0, 1.18, 0); add(DG.pelvis, M.dummy, 0, 0.9, 0)
  add(DG.neck, M.joint, 0, 1.47, 0); add(DG.head, M.dummy, 0, 1.62, 0)
  const limb = (side: number, upper: THREE.BufferGeometry, lower: THREE.BufferGeometry, handGeo: THREE.BufferGeometry, shY: number) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.26, shY, 0)
    const u = new THREE.Mesh(upper, M.dummy); u.position.y = -0.16; sh.add(u)
    const el = new THREE.Group(); el.position.y = -0.33
    const l = new THREE.Mesh(lower, M.dummy); l.position.y = -0.15
    const h = new THREE.Mesh(handGeo, M.joint); h.position.y = -0.33
    el.add(l, h); sh.add(el); g.add(sh)
    return [sh, el] as const
  }
  const [aL, eL] = limb(-1, DG.upArm, DG.loArm, DG.hand, 1.44)
  const [aR, eR] = limb(1, DG.upArm, DG.loArm, DG.hand, 1.44)
  const [lL, knL] = limb(-1, DG.thigh, DG.calf, DG.foot, 0.9)
  const [lR, knR] = limb(1, DG.thigh, DG.calf, DG.foot, 0.9)
  aL.rotation.set((p.aL as number[])[0], 0, (p.aL as number[])[1])
  aR.rotation.set((p.aR as number[])[0], 0, p.armRz !== undefined ? (p.armRz as number) : (p.aR as number[])[1])
  eL.rotation.x = p.eL as number; eR.rotation.x = p.eR as number
  lL.rotation.x = (p.lL as number[])[0]; lR.rotation.x = (p.lR as number[])[0]
  if (p.knL !== undefined) { knL.rotation.x = p.knL as number; knR.rotation.x = p.knR as number }
  g.traverse((o) => { o.castShadow = true })
  return { g, dy: (p.dy as number) || 0 }
}
export function MAN(pose: string, x: number, z: number, rotY = 0, seatY?: number) {
  const m = makeMannequin(pose)
  m.g.position.set(x, (seatY || 0) + m.dy, z)
  m.g.rotation.y = rotY
  ROOT?.add(m.g); return m
}

/* ============================================================
   PETIT MOBILIER URBAIN / JARDIN
============================================================ */
export function buildSmallProps() {
  /* fauteuil de porche + mannequin assis */
  {
    const g = new THREE.Group(); g.position.set(8.6, 0, -1.9); g.rotation.y = -Math.PI / 2
    const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, rz = 0) => {
      const b = new THREE.Mesh(geoBox(w, h, d), m); b.position.set(x, y, z)
      b.rotation.z = rz; b.castShadow = true; g.add(b); return b
    }
    bx(0.62, 0.06, 0.55, M.woodDark, 0, 0.42, 0.05)
    bx(0.62, 0.62, 0.06, M.woodDark, 0, 0.75, -0.26, -0.15)
    bx(0.08, 0.4, 0.55, M.woodDark, -0.28, 0.22, 0.05)
    bx(0.08, 0.4, 0.55, M.woodDark, 0.28, 0.22, 0.05)
    for (const [lx, lz] of [[-0.25, 0.24], [0.25, 0.24], [-0.25, -0.18], [0.25, -0.18]])
      bx(0.06, 0.4, 0.06, M.woodDark, lx, 0.2, lz)
    ROOT?.add(g); freeze(g)
    const m = makeMannequin('sit')
    m.g.position.set(0, 0.42 - 0.43, 0); g.add(m.g)
  }
  /* balançoire animée */
  {
    const g = new THREE.Group(); g.position.set(-17.2, 0, 8.8); ROOT?.add(g)
    const legM = M.steel
    for (const sx of [-1.15, 1.15]) for (const sz of [-0.45, 0.45]) {
      const l = new THREE.Mesh(geoCyl(0.045, 0.045, 2.42, 8), legM)
      l.position.set(sx, 1.1, sz * 0.72); l.rotation.x = sz > 0 ? -0.42 : 0.42
      l.castShadow = true; g.add(l)
    }
    addBlocker(-18.5, -18.2, 0, 1.0, 8.25, 9.35)
    addBlocker(-16.2, -15.9, 0, 1.0, 8.25, 9.35)
    const bar = new THREE.Mesh(geoCyl(0.045, 0.045, 2.7, 8), legM)
    bar.rotation.z = Math.PI / 2; bar.position.y = 2.24; bar.castShadow = true; g.add(bar)
    const mkSwing = (x: number) => {
      const sw = new THREE.Group(); sw.position.set(x, 2.24, 0); g.add(sw)
      for (const cz of [-0.18, 0.18]) {
        const ch = new THREE.Mesh(geoCyl(0.014, 0.014, 1.55, 6), M.joint)
        ch.position.set(0, -0.78, cz); sw.add(ch)
      }
      const seat = new THREE.Mesh(geoBox(0.45, 0.05, 0.2), M.woodDark)
      seat.position.set(0, -1.58, 0); seat.castShadow = true; sw.add(seat)
      return sw
    }
    const swingA = mkSwing(-0.5), swingB = mkSwing(0.5)
    setSwings(swingA, swingB)
    const m = makeMannequin('sit')
    m.g.position.set(0, -1.58 - 0.43, 0); swingA.add(m.g)
    anims.push((t) => {
      swingA.rotation.x = Math.sin(t * 0.9) * 0.14
      swingB.rotation.x = Math.sin(t * 0.9 + 1.4) * 0.18
    })
  }
  /* bac à sable */
  {
    solid(-14.2, -11.8, 0, 0.25, 6.1, 8.5, M.woodDark)
    plane(-14.15, -11.85, 6.15, 8.45, M.sand as THREE.MeshStandardMaterial, 0.2, 1, 1)
    const pail = new THREE.Mesh(geoCyl(0.12, 0.09, 0.2, 10), M.red)
    pail.position.set(-12.6, 0.3, 7.4); pail.castShadow = true; ROOT?.add(pail); freeze(pail)
  }
  /* étendoir à linge */
  {
    for (const px of [-19.0, -14.5]) {
      solid(px - 0.05, px + 0.05, 0, 2.0, 10.25, 10.35, M.steel)
      solid(px - 0.35, px + 0.35, 1.9, 2.0, 10.27, 10.33, M.steel)
    }
    const wireMat = new THREE.LineBasicMaterial({ color: 0x24262a })
    const pts = [new THREE.Vector3(-19.0, 1.95, 10.3), new THREE.Vector3(-14.5, 1.95, 10.3)]
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat)
    ROOT?.add(l)
    const clothes: [THREE.Material, number, number][] = [[M.cloth, -18.2, 0.05], [curtainA, -16.8, -0.08], [curtainB, -15.4, 0.03]]
    for (const [mm, xx, rz] of clothes) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), mm)
      c.position.set(xx, 1.58, 10.3); c.rotation.z = rz; c.castShadow = true
      ROOT?.add(c); freeze(c)
    }
  }
  /* haies */
  const hedge = (cx: number, cz: number, w: number, d: number) => solid(cx - w / 2, cx + w / 2, 0, 0.75, cz - d / 2, cz + d / 2, M.hedge)
  hedge(-7.6, 3.9, 1.6, 0.7); hedge(-7.6, -3.9, 1.6, 0.7)
  hedge(7.6, 3.9, 1.6, 0.7); hedge(7.6, -3.9, 1.6, 0.7)
  hedge(-9.0, 5.6, 1.8, 0.7); hedge(9.0, -5.6, 1.8, 0.7)
  hedge(-23.3, 4.0, 0.7, 2.6); hedge(23.3, -4.0, 0.7, 2.6)
  /* table de pique-nique */
  {
    const cx = 15.0, cz = 8.0
    solid(cx - 0.9, cx + 0.9, 0.68, 0.76, cz - 0.38, cz + 0.38, M.woodDark)
    for (const s of [-1, 1]) {
      solid(cx - 0.85, cx - 0.7, 0, 0.68, cz - 0.05 + s * 0.2, cz + 0.05 + s * 0.2, M.woodDark, { cast: false })
      solid(cx + 0.7, cx + 0.85, 0, 0.68, cz - 0.05 + s * 0.2, cz + 0.05 + s * 0.2, M.woodDark, { cast: false })
      solid(cx - 0.9, cx + 0.9, 0.4, 0.46, cz + s * 0.52, cz + s * 0.72, M.woodDark)
      solid(cx - 0.82, cx - 0.72, 0, 0.42, cz + s * 0.55, cz + s * 0.68, M.woodDark, { cast: false })
      solid(cx + 0.72, cx + 0.82, 0, 0.42, cz + s * 0.55, cz + s * 0.68, M.woodDark, { cast: false })
    }
    addBlocker(cx - 0.9, cx + 0.9, 0, 0.76, cz - 0.38, cz + 0.38)
  }
  /* poubelles */
  const trash = (cx: number, cz: number) => {
    const c = new THREE.Mesh(geoCyl(0.3, 0.27, 0.85, 12), M.olive)
    c.position.set(cx, 0.43, cz); c.castShadow = true; ROOT?.add(c); freeze(c)
    const lid = new THREE.Mesh(geoCyl(0.32, 0.32, 0.07, 12), M.dark)
    lid.position.set(cx, 0.89, cz); ROOT?.add(lid); freeze(lid)
    addBlocker(cx - 0.3, cx + 0.3, 0, 0.92, cz - 0.3, cz + 0.3)
  }
  trash(-9.2, 4.3); trash(-17.0, 5.6)
  /* boîtes aux lettres */
  const mailbox = (cx: number, cz: number, rotY: number) => {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = rotY
    const pole = new THREE.Mesh(geoBox(0.08, 1.1, 0.08), M.woodDark); pole.position.y = 0.55
    const box = new THREE.Mesh(geoBox(0.5, 0.3, 0.32), M.trim); box.position.y = 1.25
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 10, 1, false, 0, Math.PI), M.trim)
    top.rotation.z = Math.PI / 2; top.position.y = 1.4
    const flag = new THREE.Mesh(geoBox(0.03, 0.18, 0.05), M.red); flag.position.set(0.1, 1.5, 0.2)
    pole.castShadow = box.castShadow = true
    g.add(pole, box, top, flag); ROOT?.add(g); freeze(g)
  }
  mailbox(-6.2, 3.4, -Math.PI / 2); mailbox(6.2, -3.4, Math.PI / 2)
  /* banc de l'arrêt de bus */
  {
    const cx = -4.65, cz = -5.4
    for (const s of [-0.7, 0.7]) solid(cx - 0.06, cx + 0.06, 0, 0.45, cz + s - 0.06, cz + s + 0.06, M.steel)
    solid(cx - 0.2, cx + 0.2, 0.45, 0.51, cz - 0.78, cz + 0.78, M.woodDark)
    for (let i = 0; i < 3; i++) solid(cx - 0.22, cx - 0.16, 0.51 + i * 0.16, 0.63 + i * 0.16, cz - 0.78, cz + 0.78, M.woodDark, { cast: false })
    solid(cx - 0.24, cx - 0.18, 0.45, 1.0, cz - 0.78, cz + 0.78, M.steel, { cast: false })
  }
  /* bouche d'incendie */
  {
    const cx = -5.4, cz = 13.5
    const base = new THREE.Mesh(geoCyl(0.2, 0.22, 0.1, 10), M.red)
    base.position.set(cx, 0.05, cz); ROOT?.add(base)
    const body = new THREE.Mesh(geoCyl(0.15, 0.16, 0.5, 10), M.red)
    body.position.set(cx, 0.35, cz); body.castShadow = true; ROOT?.add(body)
    const dome = new THREE.Mesh(geoSphere(0.15, 10, 8), M.red)
    dome.position.set(cx, 0.62, cz); ROOT?.add(dome)
    for (const s of [-1, 1]) {
      const cap = new THREE.Mesh(geoCyl(0.06, 0.06, 0.12, 8), M.red)
      cap.rotation.z = Math.PI / 2; cap.position.set(cx + s * 0.18, 0.4, cz); ROOT?.add(cap)
    }
    ;[base, body, dome].forEach((m) => freeze(m))
    addBlocker(cx - 0.2, cx + 0.2, 0, 0.7, cz - 0.2, cz + 0.2)
  }
}

/* ============================================================
   PANNEAUX (ARRÊT, rues, arrêt de bus)
============================================================ */
function signMat(tex: THREE.Texture) {
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, side: THREE.DoubleSide })
}
export function buildSigns() {
  const pole = (cx: number, cz: number, h: number) => solid(cx - 0.035, cx + 0.035, 0, h, cz - 0.035, cz + 0.035, M.steel)
  pole(4.9, -10.5, 2.6)
  pole(-5.35, -6.5, 2.3)
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), signMat(TEX.stopSign))
  st.position.set(4.9, 2.35, -10.5); st.rotation.y = Math.PI
  ROOT?.add(st); freeze(st)
  pole(-4.9, 0.6, 2.7)
  const s1 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), signMat(TEX.streetSign))
  s1.position.set(-4.9, 2.5, 0.6); ROOT?.add(s1); freeze(s1)
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), signMat(TEX.streetSign2))
  s2.position.set(-4.9, 2.24, 0.6); s2.rotation.y = Math.PI / 2; ROOT?.add(s2); freeze(s2)
  pole(-5.35, -7.7, 2.3)
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), signMat(TEX.busStop))
  bs.position.set(-5.35, 2.05, -7.7); bs.rotation.y = Math.PI / 2
  ROOT?.add(bs); freeze(bs)
}

/* ============================================================
   ZONE D'ESSAI : barrières, cibles, végétation instanciée
============================================================ */
export function buildTestField() {
  for (const bx of [14, 17.5, 21]) {
    solid(bx - 1.2, bx + 1.2, 0, 0.55, -14.35, -13.65, M.concrete)
    solid(bx - 1.2, bx + 1.2, 0.55, 1.0, -14.1, -13.9, M.concrete)
  }
  const tgt = (cx: number, cz: number, rotY: number) => {
    solid(cx - 0.06, cx + 0.06, 0, 1.5, cz - 0.06, cz + 0.06, M.woodDark)
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), signMat(TEX.silhouette))
    p.position.set(cx, 1.15, cz); p.rotation.y = rotY; p.castShadow = true
    ROOT?.add(p); freeze(p)
    addBlocker(cx - 0.6, cx + 0.6, 0.5, 1.7, cz - 0.08, cz + 0.08)
  }
  tgt(-12, -13, Math.PI / 2); tgt(-16, -14.5, Math.PI / 2.2)

  /* touffes d'herbe sèche instanciées */
  const tuftGeo = new THREE.ConeGeometry(0.055, 0.36, 4)
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0xa89a5a, roughness: 1, flatShading: true })
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, 240)
  const d = new THREE.Object3D(); let ti = 0
  const zones = [[5.9, 9.5, 0.5, 10.2], [-9.5, -5.9, 0.5, 10.2], [5.9, 9.5, -10.2, -0.5], [-9.5, -5.9, -10.2, -0.5],
    [-22.5, -3.4, 5.4, 10.8], [3.4, 22.5, 5.4, 10.8], [-22.5, -3.4, -10.8, -5.4], [3.4, 22.5, -10.8, -5.4]]
  while (ti < 160) {
    const z = zones[(Math.random() * zones.length) | 0]
    d.position.set(z[0] + Math.random() * (z[1] - z[0]), 0.17, z[2] + Math.random() * (z[3] - z[2]))
    d.rotation.y = Math.random() * Math.PI; d.scale.setScalar(0.7 + Math.random() * 0.7)
    d.updateMatrix(); tufts.setMatrixAt(ti++, d.matrix)
  }
  while (ti < 240) {
    const a = Math.random() * Math.PI * 2, r = 33 + Math.random() * 70
    d.position.set(Math.cos(a) * r, 0.17, Math.sin(a) * r * 0.8)
    d.rotation.y = Math.random() * Math.PI; d.scale.setScalar(0.8 + Math.random() * 1.1)
    d.updateMatrix(); tufts.setMatrixAt(ti++, d.matrix)
  }
  tufts.castShadow = true; ROOT?.add(tufts)

  /* buissons irréguliers : 3 géométries déformées (Phase 5) */
  const bushGeos = [0, 1, 2].map(() => {
    const geo = new THREE.IcosahedronGeometry(0.55, 1)
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const n = 1 + (Math.random() - 0.5) * 0.35
      pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n * 0.8, pos.getZ(i) * n)
    }
    geo.computeVertexNormals()
    return geo
  })
  const bushes = new THREE.InstancedMesh(bushGeos[0], M.hedge, 30); let bi = 0
  const bushAt = (x: number, z: number, s: number) => {
    d.position.set(x, 0.28 * s, z); d.rotation.y = Math.random() * Math.PI
    d.scale.set(s, s * 0.72, s); d.updateMatrix(); bushes.setMatrixAt(bi++, d.matrix)
  }
  bushAt(-21.5, -4.2, 1.2); bushAt(-23.0, -7.0, 0.9); bushAt(-20.0, 3.0, 0.8); bushAt(-11.0, 9.8, 1.0)
  bushAt(21.5, 4.2, 1.1); bushAt(23.0, 7.0, 0.9); bushAt(12.5, 9.9, 0.8); bushAt(24.0, -3.5, 1.0)
  bushAt(9.0, -9.5, 0.9); bushAt(-9.0, -9.5, 0.85); bushAt(-26.0, 15.0, 1.3); bushAt(26.0, -15.0, 1.2)
  bushAt(-26.0, -8.0, 1.0); bushAt(26.0, 12.0, 1.0); bushAt(8.0, 17.5, 0.9); bushAt(-8.0, -18.5, 1.0)
  while (bi < 26) { const a = Math.random() * Math.PI * 2, r = 32 + Math.random() * 55; bushAt(Math.cos(a) * r, Math.sin(a) * r * 0.8, 0.8 + Math.random() * 0.8) }
  bushes.castShadow = true; ROOT?.add(bushes)

  /* rochers : 2 géométries déformées (Phase 5) */
  const rockGeos = [0, 1].map(() => {
    const geo = new THREE.DodecahedronGeometry(0.28, 0)
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const n = 0.75 + Math.random() * 0.5
      pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n * 0.7, pos.getZ(i) * n)
    }
    geo.computeVertexNormals()
    return geo
  })
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8d8579, roughness: 1, flatShading: true })
  const rocks = new THREE.InstancedMesh(rockGeos[0], rockMat, 40); let ri = 0
  const rockAt = (x: number, z: number, s: number) => {
    d.position.set(x, 0.14 * s, z); d.rotation.set(Math.random() * 3, Math.random() * 3, 0)
    d.scale.setScalar(s); d.updateMatrix(); rocks.setMatrixAt(ri++, d.matrix)
  }
  rockAt(-27.0, 17.0, 1.3); rockAt(27.5, -17.0, 1.1); rockAt(-27.5, -11.0, 0.9); rockAt(26.5, 16.5, 1.0)
  while (ri < 30) { const a = Math.random() * Math.PI * 2, r = 31 + Math.random() * 75; rockAt(Math.cos(a) * r, Math.sin(a) * r * 0.8, 0.5 + Math.random() * 1.2) }
  rockAt(6.8, 19.0, 0.8); rockAt(-7.5, -19.5, 0.7); rockAt(24.5, 0, 0.9); rockAt(-24.5, -1.5, 0.8)
  rockAt(2.5, -20.3, 0.6); rockAt(-2.8, 20.2, 0.7)
  rocks.castShadow = true; ROOT?.add(rocks)
}

/* ============================================================
   ARBRES — tronc conique + branchues + feuillage irrégulier (Phase 5)
============================================================ */
function foliageGeo(r: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(r, 1)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const n = 0.82 + Math.random() * 0.4
    pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n * 0.85, pos.getZ(i) * n)
  }
  geo.computeVertexNormals()
  return geo
}
export function buildTrees() {
  const tree = (cx: number, cz: number, s: number, dead: boolean) => {
    solid(cx - 0.16 * s, cx + 0.16 * s, 0, 2.7 * s, cz - 0.16 * s, cz + 0.16 * s, M.trunk)
    if (dead) {
      for (const [a, r, h] of [[0.5, 0.5, 1.4], [2.2, 0.4, 1.1], [4.0, 0.55, 1.2], [5.5, 0.3, 0.9]]) {
        const b = new THREE.Mesh(geoCyl(0.05 * s, 0.08 * s, h * s, 6), M.trunk)
        b.position.set(cx + Math.sin(a) * r * s, 2.7 * s + h * s * 0.4, cz + Math.cos(a) * r * s)
        b.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7)
        b.castShadow = true; ROOT?.add(b); freeze(b)
      }
      return
    }
    const blob = (dx: number, dy: number, dz: number, r: number, mm: THREE.Material) => {
      const b = new THREE.Mesh(foliageGeo(r), mm)
      b.position.set(cx + dx, 2.7 * s + dy, cz + dz)
      b.castShadow = true; ROOT?.add(b); freeze(b)
    }
    blob(0, 0.5, 0, 1.25 * s, M.leaf); blob(0.8 * s, 0.1, 0.5 * s, 0.9 * s, M.leaf2)
    blob(-0.7 * s, 0.15, -0.4 * s, 0.85 * s, M.leaf2); blob(0.2 * s, 0.9 * s, -0.2 * s, 0.7 * s, M.leaf)
  }
  tree(-20.5, 8.8, 1.15, false); tree(25.0, -9.0, 1.0, false); tree(-5.5, -16.5, 1.2, true)
}

/* ============================================================
   POUSSIÈRE EN SUSPENSION
============================================================ */
export function buildDust() {
  const N = 160, pos = new Float32Array(N * 3), seed: number[] = []
  for (let i = 0; i < N; i++) {
    pos[i * 3] = -28 + Math.random() * 56; pos[i * 3 + 1] = 0.3 + Math.random() * 3
    pos[i * 3 + 2] = -20 + Math.random() * 40; seed.push(Math.random() * 10)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xd9c9a5, size: 0.05, transparent: true, opacity: 0.45, depthWrite: false,
  }))
  ROOT?.add(pts)
  anims.push((t) => {
    const arr = geo.attributes.position.array as Float32Array
    for (let i = 0; i < N; i++) {
      arr[i * 3] += Math.sin(t * 0.35 + seed[i]) * 0.0035
      arr[i * 3 + 1] += Math.cos(t * 0.3 + seed[i] * 2) * 0.002
      if (arr[i * 3] > 28) arr[i * 3] = -28; if (arr[i * 3] < -28) arr[i * 3] = 28
    }
    geo.attributes.position.needsUpdate = true
  })
}

/* horloge à l'heure réelle */
export function registerClockAnim() {
  anims.push(() => {
    const d = new Date()
    const hF = ((d.getHours() % 12) + d.getMinutes() / 60) / 12
    const mF = (d.getMinutes() + d.getSeconds() / 60) / 60
    for (const c of clockHands) c.grp.rotation.z = (c.type === 'h' ? -hF : -mF) * Math.PI * 2
  })
}
