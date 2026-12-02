import * as THREE from 'three'
import { beginWorld } from './state'
import { buildTerrain, buildPerimeter, buildLamps, buildPowerLines, buildFences } from './world'
import { buildHouse, buildGarage } from './houses'
import {
  buildBus, buildTower, buildBunker, buildTruck, buildCar,
  MAN, buildSmallProps, buildSigns, buildTestField, buildTrees, buildDust, registerClockAnim,
} from './props'

/* construction complète du monde — retourne la racine à monter dans la scène */
export function buildWorld(): THREE.Group {
  const root = beginWorld()

  buildTerrain()
  buildPerimeter()
  buildLamps()
  buildPowerLines()
  buildFences()

  buildHouse(-22.7, 0, 0, 'A')
  buildHouse(22.7, 0, Math.PI, 'B')
  buildGarage()
  buildCar(-13.0, 7.8, 0, 4.4, 1.8, 0x7d94a5)

  buildBus()
  buildTower()
  buildBunker()
  buildTruck()
  buildSmallProps()
  buildSigns()
  buildTestField()
  buildTrees()
  buildDust()

  /* mannequins d'essai */
  MAN('wave', 0.9, 0.7, -0.5)
  MAN('sit', -4.62, -5.4, Math.PI / 2, 0.45)
  MAN('armsOut', 7.2, -3.8, 0.4)
  MAN('armsUp', 1.6, -11.8, Math.PI)
  MAN('stand', -1.5, -11.5, 0)
  MAN('stand', 1.2, 15.5, -2.4, 0.15)
  MAN('sit', 0.75, -9.3, Math.PI, 1.02)
  MAN('sit', -0.35, -8.1, Math.PI, 1.02)
  MAN('sit', -0.35, -10.8, Math.PI, 1.02)
  MAN('stand', 8.7, 1.5, -Math.PI / 2, 2.95)
  MAN('stand', -11.2, -3.5, 2.6, 0.15)
  MAN('stand', 21.7, -0.5, -Math.PI / 2, 0.15)
  MAN('stand', -17.1, 3.8, 2.4, 2.95)

  registerClockAnim()
  return root
}
