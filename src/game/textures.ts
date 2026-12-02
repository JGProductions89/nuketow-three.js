import * as THREE from 'three'

export type TexFn = (g: CanvasRenderingContext2D, w: number, h: number) => void

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!]
}

function canvasTexture(c: HTMLCanvasElement, rep: [number, number], srgb: boolean): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rep[0], rep[1])
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 4
  return t
}

export function ctex(w: number, h: number, fn: TexFn, rep: [number, number] = [1, 1]): THREE.CanvasTexture {
  const [c, g] = makeCanvas(w, h)
  fn(g, w, h)
  return canvasTexture(c, rep, true)
}

/* grain clair/sombre commun */
export function speckle(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) {
  for (let i = 0; i < n; i++) {
    const v = Math.random()
    g.fillStyle = `rgba(${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},${v > 0.5 ? 245 : 10},${a * Math.random()})`
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2)
  }
}

/* ---- dérivés PBR : normal map + roughness map depuis une carte de hauteur ---- */

/* dessine une carte de hauteur parallèle à une texture albedo */
function heightCanvas(w: number, h: number, fn: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const [c, g] = makeCanvas(w, h)
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
  fn(g)
  return c
}

/* Sobel : carte de hauteur -> normal map (espace linéaire, non sRGB) */
function normalFromHeight(hc: HTMLCanvasElement, strength = 2.0): THREE.CanvasTexture {
  const w = hc.width, h = hc.height
  const src = hc.getContext('2d')!.getImageData(0, 0, w, h).data
  const [nc, ng] = makeCanvas(w, h)
  const out = ng.createImageData(w, h)
  const H = (x: number, y: number) => {
    const xi = (x + w) % w, yi = (y + h) % h
    return src[(yi * w + xi) * 4] / 255
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (H(x - 1, y) - H(x + 1, y)) * strength
      const dy = (H(x, y - 1) - H(x, y + 1)) * strength
      const len = Math.hypot(dx, dy, 1)
      const i = (y * w + x) * 4
      out.data[i] = ((dx / len) * 0.5 + 0.5) * 255
      out.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255
      out.data[i + 2] = (1 / len) * 0.5 * 255 + 127
      out.data[i + 3] = 255
    }
  }
  ng.putImageData(out, 0, 0)
  return canvasTexture(nc, [1, 1], false)
}

function roughFromGray(fn: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 256, h = 256): THREE.CanvasTexture {
  const [c, g] = makeCanvas(w, h)
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h)
  fn(g, w, h)
  return canvasTexture(c, [1, 1], false)
}

/* ============================================================
   TEXTURES ALBEDO (canvas 2D, aucune image externe)
============================================================ */
export const TEX: Record<string, THREE.CanvasTexture> = {}

TEX.sand = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#cfb98a'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${170 + Math.random() * 40 | 0},${150 + Math.random() * 30 | 0},${100 + Math.random() * 30 | 0},.5)`
    g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, 14 + Math.random() * 30, Math.random() * 3, 0, 7); g.fill()
  }
  speckle(g, w, h, 2600, 0.14)
}, [26, 26])

TEX.asphalt = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#4a4a4c'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 24; i++) {
    g.fillStyle = `rgba(30,30,32,${0.25 * Math.random()})`
    g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 40 + Math.random() * 70, 25 + Math.random() * 40, Math.random() * 3, 0, 7); g.fill()
  }
  for (let i = 0; i < 900; i++) { /* agrégats */
    g.fillStyle = `rgba(${90 + Math.random() * 50 | 0},${90 + Math.random() * 50 | 0},${88 + Math.random() * 50 | 0},.30)`
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5)
  }
  speckle(g, w, h, 3200, 0.16)
}, [3, 16])

TEX.sidewalk = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#c9c5bc'; g.fillRect(0, 0, w, h)
  speckle(g, w, h, 700, 0.10)
  g.strokeStyle = 'rgba(70,68,62,.55)'; g.lineWidth = 3
  g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke()
}, [1, 22])

TEX.concrete = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#b6b2a8'; g.fillRect(0, 0, w, h)
  speckle(g, w, h, 1600, 0.12)
  g.strokeStyle = 'rgba(90,88,80,.35)'; g.lineWidth = 2
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.lineTo(Math.random() * w, h); g.stroke() }
}, [4, 4])

TEX.grass = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#8a9a54'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(150,160,90,.5)' : 'rgba(105,118,62,.5)'
    g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 50, 12 + Math.random() * 26, Math.random() * 3, 0, 7); g.fill()
  }
  for (let i = 0; i < 700; i++) { /* brins */
    g.strokeStyle = `rgba(${90 + Math.random() * 60 | 0},${110 + Math.random() * 60 | 0},${50 + Math.random() * 40 | 0},.5)`
    g.lineWidth = 1
    const x = Math.random() * w, y = Math.random() * h
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 4, y - 3 - Math.random() * 4); g.stroke()
  }
  speckle(g, w, h, 2400, 0.12)
}, [8, 8])

function siding(base: string, dark: string): THREE.CanvasTexture {
  return ctex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, 600, 0.08)
    g.strokeStyle = dark; g.lineWidth = 2
    for (let y = 0; y <= h; y += 32) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke()
      g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(0, y + 3); g.lineTo(w, y + 3); g.stroke()
      g.strokeStyle = dark
    }
    const sx = Math.random() * w; g.strokeStyle = 'rgba(255,255,255,.10)'
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(sx, y); g.lineTo(sx, y + 32); g.stroke() }
  })
}
TEX.sidingY = siding('#d9b348', 'rgba(120,90,20,.45)')
TEX.sidingT = siding('#7fa79b', 'rgba(50,90,80,.45)')
TEX.sidingW = siding('#e8e4da', 'rgba(140,135,120,.4)')

TEX.plaster = ctex(256, 256, (g, w, h) => { g.fillStyle = '#ece5d8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 420, 0.05) }, [2, 2])
TEX.wallpaper = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#ddd3bd'; g.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 22) { g.fillStyle = (x / 22) % 2 ? '#d3c6aa' : '#ddd3bd'; g.fillRect(x, 0, 22, h) }
  speckle(g, w, h, 300, 0.05)
}, [3, 1])
TEX.wFloor = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#a5794e'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 36) {
    g.fillStyle = `rgba(80,50,25,${0.5 + Math.random() * 0.2})`
    g.fillRect(0, y, w, 3)
    for (let x = Math.random() * w; x < w; x += 90 + Math.random() * 60) g.fillRect(x, y, 2, 36)
    g.fillStyle = 'rgba(255,220,170,.08)'; g.fillRect(0, y + 3, w, 6)
  }
  speckle(g, w, h, 500, 0.06)
}, [3, 3])
TEX.woodDark = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#6e4f33'; g.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 18 + Math.random() * 14) {
    g.strokeStyle = 'rgba(40,24,12,.5)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke()
  }
  speckle(g, w, h, 300, 0.08)
}, [1, 1])
function shingle(a1: string, a2: string, line: string): THREE.CanvasTexture {
  return ctex(256, 256, (g, w, h) => {
    g.fillStyle = a1; g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 26) {
      const off = (y / 26) % 2 ? 24 : 0
      for (let x = -24; x < w; x += 48) {
        g.fillStyle = line; g.fillRect(x + off, y, 46, 4)
        g.fillStyle = `rgba(${a2 === 'd' ? '90,86,82' : '110,96,80'},${0.25 + Math.random() * 0.2})`
        g.fillRect(x + off, y + 4, 46, 22)
      }
    }
    speckle(g, w, h, 400, 0.08)
  }, [5, 3])
}
TEX.roofD = shingle('#55524f', 'd', 'rgba(30,28,26,.7)')
TEX.roofB = shingle('#5d5348', 'b', 'rgba(36,30,24,.7)')
TEX.brick = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfc5b8'; g.fillRect(0, 0, w, h)
  for (let y = 0, r = 0; y < h; y += 26, r++) {
    const off = r % 2 ? 30 : 0
    for (let x = -30; x < w; x += 60) {
      g.fillStyle = `rgb(${150 + Math.random() * 26 | 0},${84 + Math.random() * 16 | 0},${62 + Math.random() * 14 | 0})`
      g.fillRect(x + off, y, 58, 24)
    }
  }
  speckle(g, w, h, 500, 0.08)
}, [4, 4])
TEX.busSide = ctex(1024, 256, (g, w, h) => {
  g.fillStyle = '#e3b028'; g.fillRect(0, 0, w, h)
  speckle(g, w, h, 600, 0.05)
  g.fillStyle = '#1d1d1f'; g.fillRect(0, h * 0.52, w, 7); g.fillRect(0, h * 0.62, w, 7)
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 0, w, 6)
  for (let x = 30; x < w; x += 95) { g.fillStyle = 'rgba(120,80,10,.35)'; g.fillRect(x, 10, 4, h - 20) }
}, [1, 1])
TEX.hazard = ctex(256, 128, (g, w, h) => {
  g.fillStyle = '#d8b62a'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#1c1c1e'
  for (let x = -h; x < w + h; x += 64) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 0); g.lineTo(x + 32 + h, h); g.lineTo(x + h, h); g.fill()
  }
  speckle(g, w, h, 260, 0.12)
}, [16, 1])
function rug(cA: string, cB: string, cC: string) {
  return ctex(256, 256, (g, w, h) => {
    g.fillStyle = cA; g.fillRect(0, 0, w, h)
    g.fillStyle = cB; g.fillRect(14, 14, w - 28, h - 28)
    g.fillStyle = cC; g.fillRect(26, 26, w - 52, h - 52)
    g.strokeStyle = cB; g.lineWidth = 5; g.strokeRect(40, 40, w - 80, h - 80)
    g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.stroke()
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(50 + i * 52, 40); g.lineTo(50 + i * 52, h - 40); g.stroke() }
    speckle(g, w, h, 600, 0.06)
  })
}
TEX.rugA = rug('#a55e3c', '#e4d3b2', '#7a4028')
TEX.rugB = rug('#3c5a80', '#cdd6e0', '#28415f')
function painting(c1: string, c2: string) {
  return ctex(160, 200, (g, w, h) => {
    g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, w, h)
    g.fillStyle = c1; g.beginPath(); g.ellipse(w * 0.4, h * 0.45, 50, 34, 0, 0, 7); g.fill()
    g.fillStyle = c2; g.fillRect(0, h * 0.62, w, h * 0.38)
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(w * 0.72, h * 0.28, 16, 0, 7); g.fill()
    speckle(g, w, h, 220, 0.05)
  })
}
TEX.paintA = painting('#c98a4b', '#8a9a54')
TEX.paintB = painting('#5a7a9c', '#c9b98a')
TEX.clockFace = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill()
  g.strokeStyle = '#22242a'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 5, 0, 7); g.stroke()
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, l = i % 5 ? 10 : 20
    g.lineWidth = i % 5 ? 3 : 6; g.beginPath()
    g.moveTo(w / 2 + Math.cos(a) * (w / 2 - 14), h / 2 + Math.sin(a) * (w / 2 - 14))
    g.lineTo(w / 2 + Math.cos(a) * (w / 2 - 14 - l), h / 2 + Math.sin(a) * (w / 2 - 14 - l)); g.stroke()
  }
  g.fillStyle = '#22242a'; g.font = 'bold 44px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('12', w / 2, h * 0.17); g.fillText('3', w * 0.85, h / 2); g.fillText('6', w / 2, h * 0.84); g.fillText('9', w * 0.16, h / 2)
})
TEX.stopSign = ctex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h)
  g.fillStyle = '#b3271e'; g.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4
    const x = w / 2 + Math.cos(a) * w / 2 - 2, y = h / 2 + Math.sin(a) * h / 2 - 2
    i ? g.lineTo(x, y) : g.moveTo(x, y)
  }
  g.closePath(); g.fill()
  g.strokeStyle = '#f2efe6'; g.lineWidth = 6; g.stroke()
  g.fillStyle = '#f2efe6'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('ARRÊT', w / 2, h / 2)
})
TEX.streetSign = ctex(256, 64, (g, w, h) => {
  g.fillStyle = '#2e6b45'; g.fillRect(0, 0, w, h)
  g.strokeStyle = '#f0f0ea'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8)
  g.fillStyle = '#f0f0ea'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('RUE ATOMIQUE', w / 2, h / 2)
})
TEX.streetSign2 = ctex(256, 64, (g, w, h) => {
  g.fillStyle = '#2e6b45'; g.fillRect(0, 0, w, h)
  g.strokeStyle = '#f0f0ea'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8)
  g.fillStyle = '#f0f0ea'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('AV. DU DÉSERT', w / 2, h / 2)
})
TEX.busStop = ctex(256, 128, (g, w, h) => {
  g.fillStyle = '#2e5a8a'; g.fillRect(0, 0, w, h)
  g.strokeStyle = '#f0f0ea'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10)
  g.fillStyle = '#f0f0ea'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('ARRÊT DE BUS', w / 2, h / 2)
})
TEX.cloth = ctex(128, 128, (g, w, h) => {
  g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(150,160,200,.35)'
  for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 8, h)
  speckle(g, w, h, 200, 0.05)
})
TEX.doorA = ctex(128, 256, (g, w, h) => {
  g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(40,22,10,.6)'; g.lineWidth = 4
  g.strokeRect(14, 14, w - 28, h * 0.4); g.strokeRect(14, h * 0.48, w - 28, h * 0.44)
  speckle(g, w, h, 240, 0.07)
})
TEX.doorB = ctex(128, 256, (g, w, h) => {
  g.fillStyle = '#46586e'; g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(15,22,32,.6)'; g.lineWidth = 4
  g.strokeRect(14, 14, w - 28, h * 0.4); g.strokeRect(14, h * 0.48, w - 28, h * 0.44)
  speckle(g, w, h, 240, 0.07)
})
TEX.numA = ctex(64, 64, (g, w, h) => {
  g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#22242a'; g.font = 'bold 40px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('1', w / 2, h / 2 + 2)
})
TEX.numB = ctex(64, 64, (g, w, h) => {
  g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#22242a'; g.font = 'bold 40px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('2', w / 2, h / 2 + 2)
})
TEX.silhouette = ctex(128, 128, (g, w, h) => {
  g.fillStyle = '#c9a36a'; g.fillRect(0, 0, w, h)
  g.strokeStyle = '#7a5a34'; g.lineWidth = 4
  for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(w / 2, h / 2, i * 18, 0, 7); g.stroke() }
  g.fillStyle = '#7a5a34'; g.beginPath(); g.arc(w / 2, h / 2, 6, 0, 7); g.fill()
})

/* ============================================================
   NORMAL MAPS + ROUGHNESS MAPS dérivées des cartes de hauteur
============================================================ */
const NRM: Record<string, THREE.CanvasTexture> = {}

NRM.siding = normalFromHeight(heightCanvas(256, 256, (g) => {
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = '#b0b0b0'; g.fillRect(0, y, 256, 3)
    g.fillStyle = '#f0f0f0'; g.fillRect(0, y + 3, 256, 4)
    g.fillStyle = '#5a5a5a'; g.fillRect(0, y + 31, 256, 1)
  }
}), 2.2)

NRM.brick = normalFromHeight(heightCanvas(256, 256, (g) => {
  for (let y = 0, r = 0; y < 256; y += 26, r++) {
    const off = r % 2 ? 30 : 0
    g.fillStyle = '#4a4a4a'; g.fillRect(0, y, 256, 3)
    for (let x = -30; x < 256; x += 60) {
      g.fillStyle = '#404040'; g.fillRect(x + off, y, 2, 24)
      g.fillStyle = '#e8e8e8'; g.fillRect(x + off + 3, y + 4, 53, 19)
    }
  }
}), 2.0)

NRM.roof = normalFromHeight(heightCanvas(256, 256, (g) => {
  for (let y = 0; y < 256; y += 26) {
    const off = (y / 26) % 2 ? 24 : 0
    for (let x = -24; x < 256; x += 48) {
      g.fillStyle = '#303030'; g.fillRect(x + off, y, 46, 5)
      g.fillStyle = '#d0d0d0'; g.fillRect(x + off + 2, y + 6, 42, 18)
    }
  }
}), 2.4)

NRM.wFloor = normalFromHeight(heightCanvas(256, 256, (g) => {
  for (let y = 0; y < 256; y += 36) {
    g.fillStyle = '#303030'; g.fillRect(0, y, 256, 3)
    g.fillStyle = '#e0e0e0'; g.fillRect(0, y + 3, 256, 5)
    for (let x = Math.random() * 90; x < 256; x += 90 + Math.random() * 60) { g.fillStyle = '#404040'; g.fillRect(x, y, 2, 36) }
  }
}), 1.6)

NRM.asphalt = normalFromHeight(heightCanvas(512, 512, (g) => {
  for (let i = 0; i < 2600; i++) {
    const v = 100 + Math.random() * 130 | 0
    g.fillStyle = `rgb(${v},${v},${v})`
    g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 0.8 + Math.random() * 1.8, 0, 7); g.fill()
  }
  for (let i = 0; i < 20; i++) {
    g.fillStyle = `rgba(40,40,40,${0.3 * Math.random()})`
    g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 40 + Math.random() * 70, 25 + Math.random() * 40, Math.random() * 3, 0, 7); g.fill()
  }
}), 1.2)

NRM.sidewalk = normalFromHeight(heightCanvas(256, 256, (g) => {
  g.strokeStyle = '#303030'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 252)
  g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke()
  g.fillStyle = '#e8e8e8'; g.fillRect(6, 6, 118, 244); g.fillRect(134, 6, 116, 244)
}), 1.5)

NRM.grass = normalFromHeight(heightCanvas(512, 512, (g) => {
  for (let i = 0; i < 1600; i++) {
    const v = 120 + Math.random() * 120 | 0
    g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1
    const x = Math.random() * 512, y = Math.random() * 512
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 5, y - 3 - Math.random() * 5); g.stroke()
  }
}), 1.0)

NRM.concrete = normalFromHeight(heightCanvas(512, 512, (g) => {
  for (let i = 0; i < 1800; i++) {
    const v = 110 + Math.random() * 120 | 0
    g.fillStyle = `rgb(${v},${v},${v})`
    g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 2)
  }
  g.strokeStyle = 'rgba(50,50,50,.5)'; g.lineWidth = 2
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(Math.random() * 512, 0); g.lineTo(Math.random() * 512, 512); g.stroke() }
}), 1.0)

NRM.sand = normalFromHeight(heightCanvas(512, 512, (g) => {
  for (let i = 0; i < 1400; i++) {
    const v = 110 + Math.random() * 130 | 0
    g.fillStyle = `rgb(${v},${v},${v})`
    g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 26, 4 + Math.random() * 12, Math.random() * 3, 0, 7); g.fill()
  }
}), 0.8)

/* roughness : taches mates/brillantes pour asphalte et béton */
NRM.roughAsphalt = roughFromGray((g, w, h) => {
  for (let i = 0; i < 60; i++) {
    const v = 170 + Math.random() * 80 | 0
    g.fillStyle = `rgba(${v},${v},${v},.5)`
    g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 15 + Math.random() * 40, Math.random() * 3, 0, 7); g.fill()
  }
}, 256, 256)

export { NRM }
