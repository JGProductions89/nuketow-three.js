import * as THREE from 'three'
import { M } from './materials'
import { TEX } from './textures'
import { gSolid, gMesh } from './builders'
import { geoBox, geoSphere, geoCyl } from './state'
import { curGroup } from './builders'

export const curtainA = new THREE.MeshStandardMaterial({ map: TEX.cloth, color: 0xc9b287, roughness: 1, side: THREE.DoubleSide })
export const curtainB = new THREE.MeshStandardMaterial({ map: TEX.cloth, color: 0x9fb3c0, roughness: 1, side: THREE.DoubleSide })

let FY = 0

function tableG(x1: number, x2: number, z1: number, z2: number, h: number, matt?: THREE.Material) {
  gSolid(x1, x2, h + FY, h + FY + 0.06, z1, z2, matt || M.woodDark)
  for (const [lx, lz] of [[x1 + 0.08, z1 + 0.08], [x2 - 0.08, z1 + 0.08], [x1 + 0.08, z2 - 0.08], [x2 - 0.08, z2 - 0.08]])
    gMesh(0.07, h, 0.07, matt || M.woodDark).position.set(lx, h / 2 + FY, lz)
}

function chairG(x: number, z: number, ang: number, matt?: THREE.Material) {
  const c = new THREE.Group(); c.position.set(x, 0.15 + FY, z); c.rotation.y = ang
  const seat = new THREE.Mesh(geoBox(0.42, 0.05, 0.42), matt || M.woodDark); seat.position.y = 0.44
  const back = new THREE.Mesh(geoBox(0.42, 0.5, 0.05), matt || M.woodDark); back.position.set(0, 0.72, -0.19)
  c.add(seat, back)
  for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
    const l = new THREE.Mesh(geoBox(0.05, 0.44, 0.05), matt || M.woodDark)
    l.position.set(lx, 0.22, lz); c.add(l)
  }
  c.traverse((o) => { o.castShadow = true })
  curGroup()?.add(c)
}

function rugG(x: number, z: number, w: number, d: number, mm: THREE.Material) {
  const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mm)
  r.rotation.x = -Math.PI / 2; r.position.set(x, 0.165 + FY, z)
  r.receiveShadow = true; curGroup()?.add(r)
}

function paintingG(x: number, y: number, z: number, rotY: number, mm: THREE.Material, w = 0.7, h = 0.9) {
  const fr = new THREE.Mesh(geoBox(0.04, h, w), M.woodDark); fr.position.set(x, y, z)
  const cv = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mm)
  cv.position.set(x + (rotY === 0 ? 0.03 : -0.03), y, z); cv.rotation.y = rotY === 0 ? Math.PI / 2 : -Math.PI / 2
  const g = curGroup(); g?.add(fr, cv)
}

function bedG(x1: number, x2: number, z1: number, z2: number, blank: THREE.Material) {
  gSolid(x1, x2, 0.15 + FY, 0.55 + FY, z1, z2, M.woodDark)
  gSolid(x1, x1 + 0.12, 0.55 + FY, 1.25 + FY, z1, z2, M.woodDark)
  gSolid(x1 + 0.05, x2 - 0.05, 0.55 + FY, 0.72 + FY, z1 + 0.05, z2 - 0.05, M.white)
  gMesh(0.35, 0.12, 0.5, M.white).position.set(x1 + 0.35, 0.78 + FY, (z1 + z2) / 2)
  gMesh((x2 - x1) * 0.55, 0.1, (z2 - z1) - 0.14, blank).position.set(x2 - 0.5, 0.76 + FY, (z1 + z2) / 2)
}

export function buildFurniture(v: 'A' | 'B', _pal: unknown) {
  const cur = v === 'A' ? curtainA : curtainB
  /* ---- cuisine ---- */
  gSolid(0.35, 1.0, 0.15, 1.05, -3.6, 2.4, M.woodDark)
  gSolid(0.35, 1.05, 1.05, 1.10, -3.6, 2.4, M.trim)
  gSolid(0.45, 0.95, 1.02, 1.07, -1.0, -0.3, M.metal, { col: false })
  gMesh(0.05, 0.32, 0.05, M.metal).position.set(0.45, 1.2, -0.65)
  gSolid(0.35, 1.0, 0.15, 1.05, 0.4, 1.2, M.dark)
  for (const bz of [0.6, 1.0]) for (const bx of [0.55, 0.82]) {
    const burn = new THREE.Mesh(geoCyl(0.09, 0.09, 0.035, 12), M.dark)
    burn.position.set(bx, 1.12, bz); curGroup()?.add(burn)
  }
  gSolid(0.35, 0.7, 1.7, 2.5, -3.6, 2.4, M.trim, { cast: false })
  gSolid(0.35, 1.15, 0.15, 2.1, 2.6, 3.45, M.white)
  gMesh(0.05, 0.5, 0.05, M.metal).position.set(1.17, 1.5, 2.85)
  tableG(3.9, 5.3, 0.4, 1.6, 0.72)
  chairG(4.0, 0.2, 0); chairG(5.2, 0.2, Math.PI); chairG(4.6, -0.35, 0); chairG(4.6, 2.15, Math.PI)
  const c1 = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.25), cur)
  c1.position.set(0.28, 1.62, -1.25); c1.rotation.y = Math.PI / 2; curGroup()?.add(c1)
  const c2 = c1.clone(); c2.position.z = 0.75; curGroup()?.add(c2)
  /* ---- séjour / salle à manger ---- */
  if (v === 'A') {
    gSolid(7.4, 8.3, 0.15, 0.55, -2.0, 1.2, M.woodDark)
    gSolid(7.4, 7.75, 0.55, 1.05, -2.0, 1.2, M.woodDark)
    gSolid(7.4, 8.3, 0.55, 0.85, -2.0, -1.78, M.woodDark)
    gSolid(7.4, 8.3, 0.55, 0.85, 0.98, 1.2, M.woodDark)
    for (let i = 0; i < 3; i++) gMesh(0.55, 0.18, 0.85, M.cushion).position.set(8.0, 0.63, -1.5 + i * 1.0)
    gSolid(9.3, 10.4, 0.42, 0.5, -0.7, 0.5, M.woodDark)
    gMesh(0.35, 0.03, 0.25, M.paper).position.set(9.7, 0.53, -0.2)
    gMesh(0.35, 0.03, 0.25, M.paper).position.set(10.0, 0.53, 0.15)
    gSolid(11.9, 12.5, 0.15, 0.6, 0.9, 2.1, M.woodDark)
    const tv = gMesh(0.07, 0.75, 1.15, M.glassDark); tv.position.set(12.05, 1.05, 1.5)
    const bez = gMesh(0.1, 0.83, 1.23, M.dark); bez.position.set(12.02, 1.05, 1.5)
    rugG(9.8, -0.1, 3.0, 2.2, M.rugA)
    gSolid(8.0, 9.2, 0.15, 2.1, 4.4, 4.9, M.woodDark)
    for (let s = 0; s < 3; s++) gSolid(8.06, 9.14, 0.55 + s * 0.5, 0.6 + s * 0.5, 4.44, 4.86, M.woodDark, { col: false })
    const bookCols = [0x8a3b2e, 0x2e5a8a, 0x3b7a4a, 0xb09040, 0x6a4a8a]
    for (let s = 0; s < 3; s++) {
      let bx = 8.2
      while (bx < 8.9) {
        const bw = 0.07 + Math.random() * 0.08, bh = 0.28 + Math.random() * 0.1
        gMesh(bw, bh, 0.3, new THREE.MeshStandardMaterial({ color: bookCols[(Math.random() * 5) | 0], roughness: 0.9 }))
          .position.set(bx + bw / 2, 0.62 + s * 0.5 + bh / 2, 4.65); bx += bw + 0.015
      }
    }
    gSolid(12.1, 12.5, 0.15, 0.5, -4.5, -3.7, M.woodDark)
    const pole = gMesh(0.05, 1.5, 0.05, M.steel); pole.position.set(12.3, 1.25, -4.1)
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 10, 1, true), M.paper)
    shade.position.set(12.3, 2.05, -4.1); curGroup()?.add(shade)
    paintingG(7.33, 1.7, -2.8, 0, M.paintA)
    paintingG(12.82, 1.75, -2.2, 1, M.paintA, 0.7, 0.9)
  } else {
    tableG(8.6, 11.4, -0.9, 0.9, 0.68)
    chairG(9.0, -1.35, 0); chairG(10.0, -1.35, 0); chairG(11.0, -1.35, 0)
    chairG(9.0, 1.35, Math.PI); chairG(10.0, 1.35, Math.PI); chairG(11.0, 1.35, Math.PI)
    gSolid(11.9, 12.6, 0.15, 0.95, -3.4, -0.6, M.woodDark)
    gMesh(0.12, 0.3, 0.12, M.blueFaded).position.set(12.25, 1.1, -2.6)
    rugG(10.0, 0, 3.4, 2.4, M.rugB)
    paintingG(7.33, 1.7, -2.8, 0, M.paintB)
    paintingG(12.82, 1.75, 1.9, 1, M.paintB, 0.7, 0.9)
  }
  /* ---- étage (plancher à 2.95 : décalage FY = 2.8) ---- */
  FY = 2.8
  bedG(0.5, 2.5, -2.9, -1.4, v === 'A' ? M.cushion2 : M.cushion)
  gSolid(2.7, 3.2, 0.15 + FY, 0.6 + FY, -2.95, -2.45, M.woodDark)
  const nl = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 8, 1, true), M.paper)
  nl.position.set(2.95, 0.75 + FY, -2.7); curGroup()?.add(nl)
  gSolid(0.9, 2.1, 0.15 + FY, 2.3 + FY, 4.1, 4.7, M.woodDark)
  gMesh(0.04, 0.3, 0.04, M.metal).position.set(2.12, 1.2 + FY, 4.3)
  rugG(3.6, 0.6, 2.6, 1.8, v === 'A' ? M.rugB : M.rugA)
  if (v === 'A') {
    bedG(10.5, 12.5, 3.2, 4.7, M.cushion2)
    gMesh(0.6, 0.5, 0.5, M.paper).position.set(11.9, 0.45 + FY, -4.2)
    gMesh(0.5, 0.4, 0.45, M.paper).position.set(11.85, 0.9 + FY, -4.2)
  } else {
    tableG(9.0, 10.3, -4.5, -3.7, 0.68)
    chairG(9.6, -3.2, Math.PI)
    gMesh(0.6, 0.5, 0.5, M.paper).position.set(11.9, 0.45 + FY, -4.2)
    gMesh(0.5, 0.4, 0.45, M.paper).position.set(11.85, 0.9 + FY, -4.2)
    const mc = new THREE.Mesh(geoCyl(0.03, 0.05, 1.0, 8), M.steel)
    mc.position.set(11.5, 0.7 + FY, -4.2); curGroup()?.add(mc)
  }
  FY = 0
}
