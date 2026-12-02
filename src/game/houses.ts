import * as THREE from 'three'
import { M } from './materials'
import {
  gBegin, gEnd, gSolid, gMesh, gGlass, gableMesh, wallRun, doorPanelG, solid, freeze,
} from './builders'
import { geoBox, geoCyl, geoSphere, addBlocker, platforms, root as ROOT } from './state'
import { buildFurniture, curtainA, curtainB } from './furniture'

interface Palette { side: THREE.Material; roof: THREE.Material; shut: THREE.Material; door: THREE.Material }

const FY0 = 0
export let FY = 0
export function setFY(v: number) { FY = v }

/* ============================================================
   MAISONS — empreinte locale : x 0..13 (façade à x=13), z -5..5
   Ajouts Phase 1 : plinthe, gouttières, descentes, solins faîtier
============================================================ */
export function buildHouse(cx: number, cz: number, rot: number, v: 'A' | 'B') {
  const pal: Palette = v === 'A'
    ? { side: M.sidingY, roof: M.roofD, shut: M.shutG, door: M.doorA }
    : { side: M.sidingT, roof: M.roofB, shut: M.shutR, door: M.doorB }
  gBegin(cx, cz, rot)

  /* dalles de plancher */
  gSolid(0.25, 12.75, 0, 0.15, -4.75, 4.75, M.wFloor, { plat: true })
  gSolid(13, 14.8, 0, 0.15, -3, 3, M.woodDark, { plat: true })
  gSolid(14.8, 15.5, 0, 0.15, -1, 1, M.woodDark, { plat: true })
  /* plancher étage (3 rectangles autour de la cage d'escalier) */
  gSolid(0.25, 12.75, 2.75, 2.95, -3.5, 4.75, M.wFloor, { plat: true })
  gSolid(0.25, 4.2, 2.75, 2.95, -4.75, -3.5, M.wFloor, { plat: true })
  gSolid(8.2, 12.75, 2.75, 2.95, -4.75, -3.5, M.wFloor, { plat: true })
  /* porche : dalle-haut = plancher du balcon */
  gSolid(13, 14.8, 2.72, 2.95, -3, 3, M.woodDark, { plat: true })
  for (const zz of [-2.75, 2.75]) gSolid(14.5, 14.72, 0.15, 2.72, zz - 0.11, zz + 0.11, M.trim)
  /* garde-corps balcon */
  gSolid(14.6, 14.72, 2.95, 3.85, -3, 3, M.trim)
  gSolid(13, 14.8, 2.95, 3.85, -3.06, -2.94, M.trim)
  gSolid(13, 14.8, 2.95, 3.85, 2.94, 3.06, M.trim)
  for (let i = 0; i < 9; i++) gMesh(0.05, 0.85, 0.05, M.trim).position.set(14.66, 3.35, -2.7 + i * 0.675)

  /* fondations : plinthe béton continue sur les 4 façades, saillante de 4 cm,
     débordant de la face extérieure du bardage (13.13 / -0.13 / ±5.13) */
  gSolid(-0.17, 13.17, 0, 0.32, 4.87, 5.17, M.concrete, { cast: false })
  gSolid(-0.17, 13.17, 0, 0.32, -5.17, -4.87, M.concrete, { cast: false })
  gSolid(12.87, 13.17, 0, 0.32, -4.87, 4.87, M.concrete, { cast: false })
  gSolid(-0.17, 0.13, 0, 0.32, -4.87, 4.87, M.concrete, { cast: false })
  /* évents de vide sanitaire (façades, hors porche) */
  for (const vx of [1.8, 4.9, 8.0, 11.1]) for (const vz of [-5.17, 5.17])
    gMesh(0.3, 0.16, 0.04, M.dark).position.set(vx, 0.18, vz)
  for (const vz of [-3.9, 3.9]) gMesh(0.04, 0.16, 0.3, M.dark).position.set(13.17, 0.18, vz)
  for (const vz of [-2.2, 2.2]) gMesh(0.04, 0.16, 0.3, M.dark).position.set(-0.17, 0.18, vz)
  /* marche béton devant le porche */
  gSolid(14.8, 15.12, 0, 0.075, -1.2, 1.2, M.concrete, { cast: false })

  /* --- murs RDC --- */
  const ext = { out: pal.side, in: M.plaster, outer: 1 }
  wallRun('x', 13, -5, 5, 0, 2.75, [['s', 1.6], ['w', 1.6], ['s', 1.3], ['d', 1.0], ['s', 1.3], ['w', 1.6], ['s', 1.6]],
    0.26, ext, { shut: pal.shut })
  wallRun('x', 0, -5, 5, 0, 2.75, [['s', 4], ['w', 2], ['s', 4]], 0.26,
    { out: pal.side, in: M.plaster, outer: -1 }, { shut: pal.shut })
  wallRun('z', 5, 0, 13, 0, 2.75, [['s', 3], ['w', 1.6], ['s', 0.8], ['d', 1.0], ['s', 2], ['w', 1.6], ['s', 3]],
    0.26, { out: pal.side, in: M.plaster, outer: 1 }, { shut: pal.shut })
  wallRun('z', -5, 0, 13, 0, 2.75, [['s', 2], ['w', 1.6], ['s', 5.8], ['w', 1.6], ['s', 2]],
    0.26, { out: pal.side, in: M.plaster, outer: -1 }, { shut: pal.shut })
  /* cloison RDC salon/cuisine avec porte */
  wallRun('x', 7.2, -5, 5, 0, 2.75, [['s', 5.2], ['d', 1.0], ['s', 3.8]], 0.14, M.plaster)

  /* --- murs étage --- */
  wallRun('x', 13, -5, 5, 2.95, 5.55,
    [['s', 1.8], ['w', 1.6], ['s', 1.1], ['d', 1.0], ['s', 1.7], ['w', 1.6], ['s', 1.2]],
    0.26, { out: pal.side, in: M.plaster, outer: 1 }, { shut: pal.shut })
  wallRun('x', 0, -5, 5, 2.95, 5.55, [['s', 4], ['w', 2], ['s', 4]], 0.26,
    { out: pal.side, in: M.plaster, outer: -1 }, { shut: pal.shut })
  wallRun('z', 5, 0, 13, 2.95, 5.55, [['s', 3], ['w', 1.6], ['s', 5.4], ['w', 1.6], ['s', 1.4]],
    0.26, { out: pal.side, in: M.plaster, outer: 1 }, { shut: pal.shut })
  wallRun('z', -5, 0, 13, 2.95, 5.55, [['s', 2], ['w', 1.6], ['s', 5.8], ['w', 1.6], ['s', 2]],
    0.26, { out: pal.side, in: M.plaster, outer: -1 }, { shut: pal.shut })
  /* cloison étage + garde-corps de cage */
  wallRun('x', 6.5, -3.5, 4.7, 2.95, 5.55, [['s', 2.9], ['d', 1.0], ['s', 4.3]], 0.14, M.wallpaper)
  gSolid(4.2, 8.2, 2.95, 3.85, -3.56, -3.44, M.trim)
  gSolid(4.14, 4.26, 2.95, 3.85, -4.7, -3.5, M.trim)

  /* escalier : marches visuelles + rampe de plateforme */
  for (let i = 0; i < 12; i++) {
    const x0 = 4.2 + i * 0.3333, y1 = 0.15 + (i + 1) * 0.2333
    gSolid(x0, x0 + 0.36, 0.15, y1, -4.5, -3.6, M.woodDark, { col: false })
  }
  {
    const [X1, X2, Z1, Z2] = FRM_RECT(4.2, 8.2, -4.5, -3.6, cx, cz, rot)
    platforms.push({ x1: X1, x2: X2, z1: Z1, z2: Z2, y: 0.15, ramp: 1, a: 0.15, b: 2.95, axis: 'x', flip: rot ? 1 : 0 })
  }
  /* main courante inclinée */
  const rail = gMesh(4.9, 0.07, 0.06, M.woodDark)
  rail.position.set(6.2, 2.35, -3.56); rail.rotation.z = -Math.atan2(2.8, 4)
  for (let i = 0; i < 7; i++) {
    const b = gMesh(0.05, 0.8, 0.05, M.woodDark)
    const xx = 4.6 + i * 0.6, yy = 0.15 + ((xx - 4.2) / 4) * 2.8
    b.position.set(xx, yy + 0.45, -3.62)
  }
  /* portes ouvertes (visuelles) */
  doorPanelG(0.5, 13, 1.0, 2.06, pal.door, 2.1, 'x').position.y = 0
  doorPanelG(0.5, 13, 1.0, 2.06, pal.door, 2.4, 'x').position.y = 2.95

  /* pignon + toit */
  gableMesh(-0.26, 0, -5.2, 5.2, 5.55, 7.62, pal.side)
  gableMesh(13, 13.26, -5.2, 5.2, 5.55, 7.62, pal.side)
  const th = Math.atan2(2.07, 5.2)
  const s1 = gMesh(13.7, 0.18, 5.9, pal.roof); s1.position.set(6.5, 6.62, -2.62); s1.rotation.x = -th
  const s2 = gMesh(13.7, 0.18, 5.9, pal.roof); s2.position.set(6.5, 6.62, 2.62); s2.rotation.x = th
  const ridge = gMesh(13.7, 0.14, 0.3, pal.roof); ridge.position.set(6.5, 7.68, 0)

  /* solins faîtiers + gouttières + descentes (Phase 1) */
  gMesh(13.75, 0.1, 0.42, M.metal).position.set(6.5, 7.76, 0)
  for (const zz of [-5.08, 5.08]) {
    gMesh(13.3, 0.12, 0.16, M.metal).position.set(6.5, 5.6, zz)
    gMesh(0.09, 5.35, 0.09, M.metal).position.set(0.15, 2.9, zz)
    gMesh(0.14, 0.14, 0.14, M.metal).position.set(0.15, 0.14, zz)
  }

  /* cheminée (maison A) ou mât (maison B) */
  if (v === 'A') {
    gSolid(3.0, 3.7, 5.5, 8.1, -1.65, -0.95, M.brick)
    gSolid(2.85, 3.85, 8.1, 8.25, -1.8, -0.8, M.concrete)
    gMesh(0.14, 0.5, 0.14, M.metal).position.set(3.35, 8.5, -1.3)
  } else {
    const mast = gMesh(0.09, 2.4, 0.09, M.steel); mast.position.set(9.5, 8.6, 1.3)
    gMesh(1.3, 0.05, 0.05, M.steel).position.set(9.5, 9.5, 1.3)
    gMesh(1.0, 0.05, 0.05, M.steel).position.set(9.5, 9.2, 1.3)
  }
  /* plafonniers */
  for (const [lx, lz, ly] of [[9.8, 0, 2.6], [3.4, -1, 2.6], [9.8, 0, 5.4], [3, 0.5, 5.4]]) {
    const cord = gMesh(0.03, 0.25, 0.03, M.dark); cord.position.set(lx, ly + 0.12, lz)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M.bulb)
    bulb.position.set(lx, ly - 0.03, lz); G_ADD(bulb)
  }
  /* tapis de bienvenue */
  const dm = gMesh(0.8, 0.02, 0.5, M.paper); dm.position.set(13.5, 0.16, 0)
  /* numéro de maison */
  const num = gMesh(0.24, 0.24, 0.03, v === 'A' ? M.numA : M.numB); num.position.set(13.15, 2.35, 1.35)

  /* éclairages intérieurs (sans ombre) */
  const pl = (lx: number, ly: number, lz: number, inten: number) => {
    const p = new THREE.PointLight(0xffd9a0, inten, 9, 2)
    p.position.set(lx, ly, lz); G_ADD(p)
  }
  pl(9.8, 2.2, 0, 10); pl(3.4, 2.2, -1, 7); pl(9.8, 5.1, 0, 8); pl(3, 5.1, 0.5, 7)
  buildFurniture(v, pal)
  gEnd()
}

function FRM_RECT(lx1: number, lx2: number, lz1: number, lz2: number, cx: number, cz: number, rot: number): [number, number, number, number] {
  if (rot) return [cx - lx2, cx - lx1, cz - lz2, cz - lz1]
  return [cx + lx1, cx + lx2, cz + lz1, cz + lz2]
}

function G_ADD(o: THREE.Object3D) {
  /* ajouté au groupe courant via un mesh porteur : on triche proprement */
  curGroupAdd(o)
}
import { curGroup } from './builders'
function curGroupAdd(o: THREE.Object3D) {
  const g = curGroup()
  if (g) g.add(o)
}

/* ---- garage attenant à la maison 1 + voiture (Phase 4 pour la voiture) ---- */
export function buildGarage() {
  solid(-16.2, -10.2, 0, 0.1, 5, 10.5, M.concrete, { plat: true })
  solid(-16.45, -16.2, 0, 2.6, 5, 10.5, M.sidingW)
  solid(-10.2, -9.95, 0, 2.6, 5, 6.8, M.sidingW)
  solid(-10.2, -9.95, 0, 2.6, 8.8, 10.5, M.sidingW)
  solid(-10.2, -9.95, 2.3, 2.6, 6.8, 8.8, M.sidingW)
  solid(-16.45, -9.95, 2.3, 2.6, 10.5, 10.75, M.sidingW)
  solid(-16.45, -9.95, 0, 2.6, 10.5, 10.75, M.sidingW)
  solid(-16.45, -9.95, 2.3, 2.6, 4.95, 5.2, M.sidingW)
  solid(-16.45, -9.95, 0, 2.6, 4.95, 5.2, M.sidingW)
  solid(-16.65, -10.0, 2.6, 2.85, 4.8, 10.7, M.concrete)
  /* plinthe de fondations du garage (côtés exposés) */
  solid(-16.49, -16.2, 0, 0.3, 4.95, 10.75, M.concrete, { cast: false })
  solid(-16.45, -9.95, 0, 0.3, 10.5, 10.79, M.concrete, { cast: false })
  solid(-9.95, -9.91, 0, 0.3, 4.95, 6.8, M.concrete, { cast: false })
  solid(-9.95, -9.91, 0, 0.3, 8.8, 10.75, M.concrete, { cast: false })
  /* porte basculante relevée + rails */
  const gdoor = new THREE.Mesh(geoBox(0.06, 2.0, 2.0), M.trim)
  gdoor.position.set(-10.7, 1.9, 7.8); gdoor.rotation.x = 1.15; gdoor.castShadow = true
  ROOT?.add(gdoor); freeze(gdoor)
  solid(-10.75, -10.65, 2.4, 2.5, 6.7, 8.9, M.steel, { cast: false })
  /* ampoule de garage + douille (éclairage intérieur réaliste) */
  const wire = new THREE.Mesh(geoCyl(0.008, 0.008, 0.22, 6), M.dark)
  wire.position.set(-13.2, 2.49, 7.8); ROOT?.add(wire); freeze(wire)
  const bulb = new THREE.Mesh(geoSphere(0.06), new THREE.MeshStandardMaterial({
    color: 0xfff2d0, emissive: 0xffe2a8, emissiveIntensity: 2.4, roughness: 0.4,
  }))
  bulb.position.set(-13.2, 2.34, 7.8); ROOT?.add(bulb); freeze(bulb)
  const gl = new THREE.PointLight(0xffdfae, 5, 11, 2)
  gl.position.set(-13.2, 2.3, 7.8); ROOT?.add(gl)
}
