import * as THREE from 'three'
import { M } from './materials'
import {
  solid, plat, plane, gBegin, gEnd, gSolid, gMesh, freeze,
} from './builders'
import { addBlocker, root as ROOT, geoBox, geoCyl, geoSphere } from './state'

/* ============================================================
   TERRAIN / ROUTES / ENCEINTE DU SITE (Phase 3)
============================================================ */
export function buildTerrain() {
  plane(-450, 450, -450, 450, M.sand as THREE.MeshStandardMaterial, 0, 40, 40)
  plane(-29.4, 29.4, -21.4, 21.4, M.sand as THREE.MeshStandardMaterial, 0.012, 1, 1)
  plane(-3.2, 3.2, -21.4, 21.4, M.asphalt as THREE.MeshStandardMaterial, 0.03, 1, 10)
  plane(-5.7, -3.2, -21.4, 21.4, M.sidewalk as THREE.MeshStandardMaterial, 0.055, 1, 10)
  plane(3.2, 5.7, -21.4, 21.4, M.sidewalk as THREE.MeshStandardMaterial, 0.055, 1, 10)
  plane(-9.7, -5.7, -10.5, 10.5, M.grass as THREE.MeshStandardMaterial, 0.048, 2, 6)
  plane(9.7, 5.7, -10.5, 10.5, M.grass as THREE.MeshStandardMaterial, 0.048, 2, 6)
  plane(-22.7, -3.2, 5, 11, M.grass as THREE.MeshStandardMaterial, 0.048, 6, 2)
  plane(-22.7, -3.2, -11, -5, M.grass as THREE.MeshStandardMaterial, 0.048, 6, 2)
  plane(22.7, 3.2, 5, 11, M.grass as THREE.MeshStandardMaterial, 0.048, 6, 2)
  plane(22.7, 3.2, -11, -5, M.grass as THREE.MeshStandardMaterial, 0.048, 6, 2)
  plane(-6, 6, 12.5, 21.4, M.concrete as THREE.MeshStandardMaterial, 0.03, 2, 2)
  plane(-5, 5, -21.4, -12.5, M.concrete as THREE.MeshStandardMaterial, 0.03, 2, 2)
  plane(-10.2, -3.2, 6.6, 9.6, M.concrete as THREE.MeshStandardMaterial, 0.03, 2, 1)
  plane(-7.0, -4.7, -0.8, 0.8, M.concrete as THREE.MeshStandardMaterial, 0.03, 1, 1)
  plane(7.0, 4.7, -0.8, 0.8, M.concrete as THREE.MeshStandardMaterial, 0.03, 1, 1)

  /* bordures de trottoir */
  solid(-3.32, -3.18, 0, 0.11, -21.4, 21.4, M.concrete, { cast: false })
  solid(3.18, 3.32, 0, 0.11, -21.4, 21.4, M.concrete, { cast: false })
  /* ligne d'arrêt au carrefour sud */
  solid(-3.1, 3.1, 0.03, 0.05, 10.8, 11.0, M.roadLine, { cast: false, col: false })

  /* marquage central pointillé */
  for (let z = -20; z <= 20; z += 4) {
    if (z > -11 && z < -1) continue
    solid(-0.09, 0.09, 0.03, 0.045, z - 1.1, z + 1.1, M.roadLine, { cast: false, col: false })
  }
  /* passages piétons (deux, de part et d'autre du carrefour/bus) */
  for (let i = -3; i <= 3; i++) {
    solid(-3.1, 3.1, 0.03, 0.045, i * 0.62 - 0.24, i * 0.62 + 0.24, M.roadLine, { cast: false, col: false })
    solid(-3.1, 3.1, 0.03, 0.045, i * 0.62 + 8.6, i * 0.62 + 9.08, M.roadLine, { cast: false, col: false })
  }
}

/* ============================================================
   ENCEINTE + TOURS D'OBSERVATION + MONTAGNES
============================================================ */
const HW = 29.4, HD = 21.4, WT = 0.6

function perimWall(x1: number, x2: number, z1: number, z2: number) {
  solid(x1, x2, 0, 3.2, z1, z2, M.concrete)
  const band = (a1: number, a2: number, b1: number, b2: number) =>
    solid(a1, a2, 1.15, 1.7, b1, b2, M.hazard, { cast: false, col: false })
  if (x1 === x2) band(x1 - 0.02, x1 + 0.02, Math.min(z1, z2) + 0.5, Math.max(z1, z2) - 0.5)
  else band(Math.min(x1, x2) + 0.5, Math.max(x1, x2) - 0.5, z1 - 0.02, z1 + 0.02)
}

export function buildPerimeter() {
  perimWall(-HW - WT, -HW, -HD - WT, HD + WT); perimWall(HW, HW + WT, -HD - WT, HD + WT)
  perimWall(-HW - WT, HW + WT, -HD - WT, -HD); perimWall(-HW - WT, HW + WT, HD, HD + WT)

  function watchTower(cx: number, cz: number) {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const)
      solid(cx + dx * 0.9 - 0.09, cx + dx * 0.9 + 0.09, 0, 3.6, cz + dz * 0.9 - 0.09, cz + dz * 0.9 + 0.09, M.woodDark)
    solid(cx - 1.3, cx + 1.3, 3.6, 3.8, cz - 1.3, cz + 1.3, M.woodDark)
    solid(cx - 1.15, cx + 1.15, 3.8, 3.9, cz - 1.15, cz + 1.15, M.woodDark, { cast: false })
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.5, 4), M.dark)
    roof.position.set(cx, 4.65, cz); roof.rotation.y = Math.PI / 4; roof.castShadow = true
    ROOT?.add(roof); freeze(roof)
  }
  watchTower(-27.6, -19.6); watchTower(27.6, 19.6)

  const mountainMat = M.mountain
  function mountain(x: number, z: number, r: number, h: number) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mountainMat)
    m.position.set(x, h / 2 - 2, z); m.rotation.y = Math.random() * Math.PI; ROOT?.add(m); freeze(m)
  }
  ;[[-320, -240, 90, 64], [-120, -330, 120, 52], [150, -300, 100, 70], [340, -180, 110, 46],
    [400, 60, 90, 58], [300, 260, 120, 50], [60, 340, 130, 44], [-200, 300, 100, 60], [-360, 120, 110, 48],
    [-330, -60, 80, 40], [120, -360, 80, 38], [-60, -350, 70, 34]].forEach((a) => mountain(a[0], a[1], a[2], a[3]))
  function mesa(x: number, z: number, w: number, h: number) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.8), mountainMat)
    m.position.set(x, h / 2 - 2, z); m.rotation.y = Math.random() * 3; ROOT?.add(m); freeze(m)
  }
  mesa(-420, -160, 70, 26); mesa(430, 180, 80, 30); mesa(180, -430, 60, 22)
}

/* ============================================================
   LAMPADAIRES
============================================================ */
function lamp(cx: number, cz: number) {
  solid(cx - 0.07, cx + 0.07, 0, 4.6, cz - 0.07, cz + 0.07, M.steel)
  const dir = cx < 0 ? 1 : -1
  solid(Math.min(cx, cx + dir * 0.6) - 0.06, Math.max(cx, cx + dir * 0.6) + 0.06, 4.42, 4.56, cz - 0.06, cz + 0.06, M.steel, { col: false })
  const head = new THREE.Mesh(geoBox(0.42, 0.16, 0.24), M.steel)
  head.position.set(cx + dir * 0.6, 4.72, cz); ROOT?.add(head); freeze(head)
  const glow = new THREE.Mesh(geoBox(0.34, 0.06, 0.18), M.bulb)
  glow.position.set(cx + dir * 0.6, 4.62, cz); ROOT?.add(glow); freeze(glow)
}

export function buildLamps() {
  lamp(-5.0, -14); lamp(5.0, -14); lamp(-5.0, 10); lamp(5.0, 10)
}

/* ============================================================
   POTEAUX ÉLECTRIQUES RÉALISTES + CATÉNAIRES (Phase 3)
   traverse en bois, isolateurs, câbles avec flèche naturelle
============================================================ */
const wireMat = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.6 })

function catenary(p1: THREE.Vector3, p2: THREE.Vector3, sag: number, r = 0.018) {
  const pts: THREE.Vector3[] = []
  const N = 14
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const x = p1.x + (p2.x - p1.x) * t
    const z = p1.z + (p2.z - p1.z) * t
    const y = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * sag
    pts.push(new THREE.Vector3(x, y, z))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const geo = new THREE.TubeGeometry(curve, N, r, 5, false)
  const m = new THREE.Mesh(geo, wireMat)
  m.castShadow = false; m.receiveShadow = false
  ROOT?.add(m); freeze(m)
}

export function buildPowerLines() {
  const poleX = 6.1
  const crossY = [6.55, 6.15]
  for (const z of [-18, -9, 0, 9, 18]) {
    solid(poleX - 0.09, poleX + 0.09, 0, 7.2, z - 0.09, z + 0.09, M.trunk)
    /* traverses bois + entretoise */
    for (const y of crossY) {
      solid(poleX - 0.7, poleX + 0.7, y, y + 0.15, z - 0.06, z + 0.06, M.woodDark, { col: false })
      solid(poleX - 0.05, poleX + 0.05, y - 0.25, y, z - 0.05, z + 0.05, M.woodDark, { col: false })
    }
    /* isolateurs en verre au bout des traverses */
    for (const sx of [-0.6, 0.6]) for (const y of crossY) {
      const ins = new THREE.Mesh(geoCyl(0.035, 0.05, 0.12, 8), M.glass)
      ins.position.set(poleX + sx, y + 0.2, z)
      ROOT?.add(ins); freeze(ins)
    }
  }
  /* câbles : 2 par travée, accrochés au sommet des isolateurs, avec flèche */
  for (let i = 0; i < 4; i++) {
    const z1 = [-18, -9, 0, 9][i], z2 = [-9, 0, 9, 18][i]
    for (const sx of [-0.6, 0.6]) {
      catenary(new THREE.Vector3(poleX + sx, 6.78, z1), new THREE.Vector3(poleX + sx, 6.78, z2), 0.45)
    }
  }
  /* départs vers les bâtiments */
  catenary(new THREE.Vector3(poleX, 6.75, -18), new THREE.Vector3(19, 6.3, -8), 1.0)
  catenary(new THREE.Vector3(poleX, 6.75, 18), new THREE.Vector3(19, 6.3, 8), 1.0)
  catenary(new THREE.Vector3(poleX, 6.35, 0), new THREE.Vector3(9.7, 3.4, 0), 0.5)
}

/* ============================================================
   CLÔTURES À PIQUETS (InstancedMesh — Phase 8)
============================================================ */
export function buildFences() {
  const lines: [number, number, number, number][] = [
    [-9.3, 5, -6.3, 5], [-5.3, 5, -3.2, 5],
    [9.3, -5, 6.3, -5], [5.3, -5, 3.2, -5],
    [-9.3, -5, -6.3, -5], [-5.3, -5, -3.2, -5],
    [9.3, 5, 6.3, 5], [5.3, 5, 3.2, 5],
    [-22.7, 5.3, -3.4, 5.3], [-22.4, 5.6, -22.4, 11],
    [22.7, 5.3, 3.4, 5.3], [22.4, 5.6, 22.4, 11],
    [-22.7, -5.3, -3.4, -5.3], [-22.4, -5.6, -22.4, -11],
    [22.7, -5.3, 3.4, -5.3], [22.4, -5.6, 22.4, -11],
  ]
  const picketGeo = new THREE.BoxGeometry(0.09, 1.05, 0.035)
  const railGeo = new THREE.BoxGeometry(1, 0.07, 0.04)
  let total = 0
  for (const [x1, z1, x2, z2] of lines) {
    const len = Math.hypot(x2 - x1, z2 - z1)
    total += Math.floor(len / 0.2) + 1
  }
  const pickets = new THREE.InstancedMesh(picketGeo, M.trim as THREE.Material, total)
  const rails = new THREE.InstancedMesh(railGeo, M.trim as THREE.Material, lines.length * 2)
  const d = new THREE.Object3D()
  let pi = 0, ri = 0
  for (const [x1, z1, x2, z2] of lines) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz)
    const n = Math.floor(len / 0.2)
    const ang = Math.atan2(dz, dx) + Math.PI / 2
    for (let i = 0; i <= n; i++) {
      const t = i / n
      d.position.set(x1 + dx * t, 0.55, z1 + dz * t)
      d.rotation.set(0, ang, 0)
      d.updateMatrix(); pickets.setMatrixAt(pi++, d.matrix)
    }
    const px = -dz / len, pz = dx / len
    for (const h of [0.28, 0.82]) {
      d.position.set((x1 + x2) / 2 + px * 0, h, (z1 + z2) / 2 + pz * 0)
      d.rotation.set(0, Math.atan2(dz, dx), 0)
      d.scale.set(len, 1, 1)
      d.updateMatrix(); rails.setMatrixAt(ri++, d.matrix)
      d.scale.set(1, 1, 1)
    }
    addBlocker(Math.min(x1, x2) - 0.05, Math.max(x1, x2) + 0.05, 0, 1.1, Math.min(z1, z2) - 0.05, Math.max(z1, z2) + 0.05)
  }
  pickets.count = pi; rails.count = ri
  pickets.castShadow = true; rails.castShadow = true
  pickets.receiveShadow = true; rails.receiveShadow = true
  ROOT?.add(pickets, rails)

  /* portails entrouverts (visuel) */
  function gate(cx: number, cz: number, angle: number) {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = angle
    const p = new THREE.Mesh(geoBox(1.0, 1.0, 0.05), M.trim)
    p.position.set(0.5, 0.6, 0); p.castShadow = true; g.add(p)
    ROOT?.add(g); freeze(g)
  }
  gate(-6.3, 5, -0.9); gate(6.3, -5, 2.2); gate(-6.3, -5, 0.7); gate(6.3, 5, -2.4)
}

/* allée carport : raccord chaussée-terrain (Phase 3) */
export function buildDrivewayApron() {
  plane(-5.7, -3.2, 6.3, 9.9, M.concrete as THREE.MeshStandardMaterial, 0.028, 1, 1)
}
