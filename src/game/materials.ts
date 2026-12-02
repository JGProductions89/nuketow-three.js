import * as THREE from 'three'
import { TEX, NRM } from './textures'

function mat(tex: THREE.Texture, rough = 0.92, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal, ...extra })
}

export const M: Record<string, THREE.Material> = {
  sand: mat(TEX.sand, 1, 0, { normalMap: NRM.sand, normalScale: new THREE.Vector2(0.6, 0.6) }),
  asphalt: mat(TEX.asphalt, 0.96, 0, { normalMap: NRM.asphalt, roughnessMap: NRM.roughAsphalt }),
  sidewalk: mat(TEX.sidewalk, 0.9, 0, { normalMap: NRM.sidewalk }),
  concrete: mat(TEX.concrete, 0.95, 0, { normalMap: NRM.concrete }),
  grass: mat(TEX.grass, 1, 0, { normalMap: NRM.grass, normalScale: new THREE.Vector2(0.8, 0.8) }),
  sidingY: mat(TEX.sidingY, 0.85, 0, { normalMap: NRM.siding }),
  sidingT: mat(TEX.sidingT, 0.85, 0, { normalMap: NRM.siding }),
  sidingW: mat(TEX.sidingW, 0.85, 0, { normalMap: NRM.siding }),
  plaster: mat(TEX.plaster, 0.95),
  wallpaper: mat(TEX.wallpaper, 0.95),
  wFloor: mat(TEX.wFloor, 0.7, 0, { normalMap: NRM.wFloor }),
  woodDark: mat(TEX.woodDark, 0.8),
  roofD: mat(TEX.roofD, 0.9, 0, { normalMap: NRM.roof }),
  roofB: mat(TEX.roofB, 0.9, 0, { normalMap: NRM.roof }),
  brick: mat(TEX.brick, 0.95, 0, { normalMap: NRM.brick }),
  bus: mat(TEX.busSide, 0.45, 0.2),
  hazard: mat(TEX.hazard, 0.8),
  rugA: mat(TEX.rugA, 1),
  rugB: mat(TEX.rugB, 1),
  paintA: mat(TEX.paintA, 0.9),
  paintB: mat(TEX.paintB, 0.9),
  clock: mat(TEX.clockFace, 0.5),
  cloth: mat(TEX.cloth, 1),
  doorA: mat(TEX.doorA, 0.8),
  doorB: mat(TEX.doorB, 0.8),
  numA: mat(TEX.numA, 0.8),
  numB: mat(TEX.numB, 0.8),
}
M.white = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.85 })
M.trim = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.8 })
M.dark = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6 })
M.metal = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.35, metalness: 0.7 })
M.steel = new THREE.MeshStandardMaterial({ color: 0x5a5f66, roughness: 0.5, metalness: 0.6 })
M.tire = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 1 })
M.glass = new THREE.MeshPhysicalMaterial({
  color: 0x9db6c4, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.35,
  depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2,
})
M.glassDark = new THREE.MeshPhysicalMaterial({
  color: 0x1a2530, roughness: 0.1, metalness: 0.4, envMapIntensity: 1.4,
})
M.shutG = new THREE.MeshStandardMaterial({ color: 0x4a6741, roughness: 0.8 })
M.shutR = new THREE.MeshStandardMaterial({ color: 0x8a4a3c, roughness: 0.8 })
M.red = new THREE.MeshStandardMaterial({ color: 0xb23a2e, roughness: 0.6 })
M.redFaded = new THREE.MeshStandardMaterial({ color: 0x9e3f34, roughness: 0.5, metalness: 0.25 })
M.blueFaded = new THREE.MeshStandardMaterial({ color: 0x7d94a5, roughness: 0.5, metalness: 0.25 })
M.khaki = new THREE.MeshStandardMaterial({ color: 0xb3a071, roughness: 1 })
M.olive = new THREE.MeshStandardMaterial({ color: 0x5f6b4a, roughness: 0.8 })
M.hedge = new THREE.MeshStandardMaterial({ color: 0x556b3a, roughness: 1, flatShading: true })
M.leaf = new THREE.MeshStandardMaterial({ color: 0x5c7a3d, roughness: 1, flatShading: true })
M.leaf2 = new THREE.MeshStandardMaterial({ color: 0x6b8a46, roughness: 1, flatShading: true })
M.trunk = new THREE.MeshStandardMaterial({ color: 0x6e523a, roughness: 1 })
M.dummy = new THREE.MeshStandardMaterial({ color: 0xd9b45a, roughness: 0.65 })
M.joint = new THREE.MeshStandardMaterial({ color: 0x555a5f, roughness: 0.5, metalness: 0.4 })
M.bulb = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffdf9e, emissiveIntensity: 1.4 })
M.beacon = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2015, emissiveIntensity: 2 })
M.headlight = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff2c0, emissiveIntensity: 1.6 })
M.taillight = new THREE.MeshStandardMaterial({ color: 0xb01818, emissive: 0xc01818, emissiveIntensity: 0.8 })
M.seatBrown = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.95 })
M.paper = new THREE.MeshStandardMaterial({ color: 0xd8d2c2, roughness: 1 })
M.cushion = new THREE.MeshStandardMaterial({ color: 0xb0703f, roughness: 1 })
M.cushion2 = new THREE.MeshStandardMaterial({ color: 0x4e6e8a, roughness: 1 })
M.roadLine = new THREE.MeshStandardMaterial({ color: 0xd8d4c8, roughness: 0.9 })
M.mountain = new THREE.MeshStandardMaterial({ color: 0x8f8577, roughness: 1, flatShading: true })
