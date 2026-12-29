import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  draw(ctx, width, height)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 8
  return tex
}

function seededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function makeWoodTexture(base: string, grain: string, planks: number, vertical = false): THREE.CanvasTexture {
  const rand = seededRandom(planks * 97 + (vertical ? 13 : 7))
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    const step = (vertical ? w : h) / planks
    for (let i = 0; i < planks; i++) {
      const start = i * step
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,245,225' : '40,22,10'},${0.03 + rand() * 0.06})`
      if (vertical) ctx.fillRect(start, 0, step, h)
      else ctx.fillRect(0, start, w, step)

      // 木纹细线
      for (let g = 0; g < 14; g++) {
        ctx.strokeStyle = grain
        ctx.globalAlpha = 0.08 + rand() * 0.14
        ctx.lineWidth = 0.6 + rand() * 1.1
        ctx.beginPath()
        const offset = start + rand() * step
        for (let t = 0; t <= 512; t += 16) {
          const wobble = Math.sin(t * 0.025 + g + i) * 2.4 + (rand() - 0.5) * 1.5
          if (vertical) {
            if (t === 0) ctx.moveTo(offset + wobble, t)
            else ctx.lineTo(offset + wobble, t)
          } else {
            if (t === 0) ctx.moveTo(t, offset + wobble)
            else ctx.lineTo(t, offset + wobble)
          }
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.strokeStyle = 'rgba(35,20,10,0.28)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      if (vertical) {
        ctx.moveTo(start, 0)
        ctx.lineTo(start, h)
      } else {
        ctx.moveTo(0, start)
        ctx.lineTo(w, start)
      }
      ctx.stroke()
    }
  })
}

function makeMarbleTexture(): THREE.CanvasTexture {
  const rand = seededRandom(4242)
  return canvasTexture(512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#efede8')
    grad.addColorStop(0.5, '#e5e1da')
    grad.addColorStop(1, '#f2f0ec')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = i % 4 === 0 ? '#a89884' : '#b8b2a8'
      ctx.globalAlpha = 0.12 + rand() * 0.22
      ctx.lineWidth = 0.6 + rand() * 2.4
      ctx.beginPath()
      let x = rand() * w
      let y = rand() * h
      ctx.moveTo(x, y)
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.3) * 180
        y += (rand() - 0.4) * 180
        ctx.quadraticCurveTo(x + (rand() - 0.5) * 90, y + (rand() - 0.5) * 90, x, y)
      }
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  })
}

function makeTravertineTexture(): THREE.CanvasTexture {
  const rand = seededRandom(88)
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#dfd7c8'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(130,112,86,${rand() * 0.12})`
      ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 26, 1 + rand() * 2)
    }
    ctx.strokeStyle = 'rgba(110,98,82,0.35)'
    ctx.lineWidth = 2
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  }, 2, 2)
}

function makeFabricBump(): THREE.CanvasTexture {
  const rand = seededRandom(19)
  return canvasTexture(128, 128, (ctx, w, h) => {
    const img = ctx.createImageData(w, h)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 120 + Math.floor(rand() * 70) + ((i / 4) % 2) * 20
      img.data[i] = v
      img.data[i + 1] = v
      img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
  }, 6, 6)
}

function makeRugTexture(border: string, base: string): THREE.CanvasTexture {
  const rand = seededRandom(71)
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = border
    ctx.lineWidth = 12
    ctx.strokeRect(22, 22, w - 44, h - 44)
    ctx.lineWidth = 3
    ctx.strokeRect(40, 40, w - 80, h - 80)
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = `rgba(60,45,30,${rand() * 0.07})`
      ctx.fillRect(rand() * w, rand() * h, 2, 2)
    }
  })
}

function makeGravelTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d8d2c5'
    ctx.fillRect(0, 0, w, h)
    for (let y = 8; y < h; y += 14) {
      ctx.strokeStyle = 'rgba(105,96,80,0.45)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(255,252,244,0.55)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, y + 4)
      ctx.lineTo(w, y + 4)
      ctx.stroke()
    }
  }, 3, 3)
}

function makeTatamiTexture(): THREE.CanvasTexture {
  const rand = seededRandom(31)
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8be94'
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = `rgba(90,85,50,${0.08 + rand() * 0.12})`
      ctx.fillRect(0, y, w, 1)
    }
    ctx.fillStyle = '#4c5c46'
    ctx.fillRect(0, 0, 24, h)
    ctx.fillRect(w - 24, 0, 24, h)
  })
}

function makeArtTexture(variant: number): THREE.CanvasTexture {
  return canvasTexture(512, 640, (ctx, w, h) => {
    const palettes = [
      ['#ede6d8', '#1f5a73', '#6fa2b3', '#d2a45c'],
      ['#f2ede4', '#b86d47', '#334e58', '#d9c39b'],
      ['#e9ebe8', '#3b4d3c', '#8fa88b', '#c9a86a'],
    ]
    const [bg, c1, c2, c3] = palettes[variant % palettes.length]
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // 抽象海岸色块
    const g1 = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.85)
    g1.addColorStop(0, c2)
    g1.addColorStop(1, c1)
    ctx.fillStyle = g1
    ctx.beginPath()
    ctx.moveTo(0, h * 0.52)
    ctx.bezierCurveTo(w * 0.3, h * 0.36, w * 0.65, h * 0.62, w, h * 0.42)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = c1
    ctx.globalAlpha = 0.82
    ctx.beginPath()
    ctx.moveTo(0, h * 0.7)
    ctx.bezierCurveTo(w * 0.4, h * 0.56, w * 0.7, h * 0.78, w, h * 0.62)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.fill()
    ctx.globalAlpha = 1

    // 落日圆
    ctx.fillStyle = c3
    ctx.beginPath()
    ctx.arc(w * 0.68, h * 0.3, w * 0.13, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = bg
    ctx.globalAlpha = 0.65
    ctx.lineWidth = 4
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.moveTo(w * 0.12, h * (0.58 + i * 0.055))
      ctx.bezierCurveTo(w * 0.4, h * (0.52 + i * 0.06), w * 0.7, h * (0.64 + i * 0.05), w * 0.9, h * (0.56 + i * 0.05))
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  })
}

function makeLaptopTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#102536'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1b3d56'
    ctx.fillRect(0, 0, w, 34)
    ctx.fillStyle = '#d4b87c'
    ctx.font = 'bold 16px sans-serif'
    ctx.fillText('STARLAN HARBOR  ·  Q4 REVENUE', 20, 23)
    // 数据卡片
    const colors = ['#2b5b73', '#2b5b73', '#2b5b73']
    colors.forEach((c, i) => {
      ctx.fillStyle = c
      ctx.fillRect(22 + i * 160, 52, 144, 62)
      ctx.fillStyle = '#e3cf9f'
      ctx.fillRect(34 + i * 160, 72, 70 + i * 12, 10)
    })
    // 折线图
    ctx.fillStyle = '#173349'
    ctx.fillRect(22, 130, 296, 164)
    ctx.strokeStyle = '#d4b87c'
    ctx.lineWidth = 4
    ctx.beginPath()
    const pts = [275, 258, 262, 232, 240, 205, 212, 182, 190, 158]
    pts.forEach((y, i) => {
      const x = 40 + i * 30
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    // 右侧文本块
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#d4b87c' : '#4f7590'
      ctx.fillRect(336, 138 + i * 19, 60 + ((i * 37) % 90), 8)
    }
  })
}

export interface Materials {
  wall: THREE.MeshStandardMaterial
  wallWarm: THREE.MeshStandardMaterial
  wallSage: THREE.MeshStandardMaterial
  trim: THREE.MeshStandardMaterial
  floorWood: THREE.MeshStandardMaterial
  floorWalnut: THREE.MeshStandardMaterial
  deckWood: THREE.MeshStandardMaterial
  tatami: THREE.MeshStandardMaterial
  stoneFloor: THREE.MeshStandardMaterial
  gravel: THREE.MeshStandardMaterial
  rugCream: THREE.MeshStandardMaterial
  rugOcean: THREE.MeshStandardMaterial
  rugSand: THREE.MeshStandardMaterial
  fabricWhite: THREE.MeshStandardMaterial
  fabricCream: THREE.MeshStandardMaterial
  fabricBlue: THREE.MeshStandardMaterial
  fabricSage: THREE.MeshStandardMaterial
  fabricTerracotta: THREE.MeshStandardMaterial
  fabricNavy: THREE.MeshStandardMaterial
  fabricTaupe: THREE.MeshStandardMaterial
  sheer: THREE.MeshStandardMaterial
  leatherDark: THREE.MeshStandardMaterial
  leatherCognac: THREE.MeshStandardMaterial
  woodOak: THREE.MeshStandardMaterial
  woodWalnut: THREE.MeshStandardMaterial
  woodHinoki: THREE.MeshStandardMaterial
  marble: THREE.MeshPhysicalMaterial
  marbleDark: THREE.MeshPhysicalMaterial
  travertine: THREE.MeshStandardMaterial
  brass: THREE.MeshStandardMaterial
  chrome: THREE.MeshStandardMaterial
  blackMetal: THREE.MeshStandardMaterial
  glass: THREE.MeshPhysicalMaterial
  glassFrosted: THREE.MeshPhysicalMaterial
  mirror: THREE.MeshStandardMaterial
  screenDark: THREE.MeshStandardMaterial
  laptopScreen: THREE.MeshBasicMaterial
  bulbWarm: THREE.MeshStandardMaterial
  ledWarm: THREE.MeshStandardMaterial
  ledCool: THREE.MeshStandardMaterial
  fireGlow: THREE.MeshStandardMaterial
  paperShade: THREE.MeshStandardMaterial
  ceramicWhite: THREE.MeshStandardMaterial
  ceramicDark: THREE.MeshStandardMaterial
  ceramicGreen: THREE.MeshStandardMaterial
  potStone: THREE.MeshStandardMaterial
  soil: THREE.MeshStandardMaterial
  leaf1: THREE.MeshStandardMaterial
  leaf2: THREE.MeshStandardMaterial
  leaf3: THREE.MeshStandardMaterial
  bamboo: THREE.MeshStandardMaterial
  rock: THREE.MeshStandardMaterial
  poolTile: THREE.MeshStandardMaterial
  art: THREE.MeshStandardMaterial[]
  books: THREE.MeshStandardMaterial[]
}

function fabric(color: string, bump: THREE.Texture, roughness = 0.92): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    bumpMap: bump,
    bumpScale: 0.006,
    envMapIntensity: 0.35,
  })
}

export function createMaterials(): Materials {
  const fabricBump = makeFabricBump()
  const woodFloorTex = makeWoodTexture('#b48a5c', '#5f3d20', 9)
  woodFloorTex.repeat.set(2.5, 2.5)
  const walnutTex = makeWoodTexture('#6d4a2f', '#2d1b0e', 7, true)
  const oakTex = makeWoodTexture('#c7a578', '#7d5c36', 5, true)
  const hinokiTex = makeWoodTexture('#d9b884', '#9d7645', 4)
  const deckTex = makeWoodTexture('#9b7752', '#4f3822', 12)
  deckTex.repeat.set(3, 3)
  const marbleTex = makeMarbleTexture()
  marbleTex.repeat.set(1.5, 1.5)

  const std = (params: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ envMapIntensity: 0.45, ...params })

  return {
    wall: std({ color: '#ece7de', roughness: 0.94, envMapIntensity: 0.25 }),
    wallWarm: std({ color: '#e3d9c8', roughness: 0.92, envMapIntensity: 0.25 }),
    wallSage: std({ color: '#cfd4c5', roughness: 0.92, envMapIntensity: 0.25 }),
    trim: std({ color: '#f6f3ed', roughness: 0.7 }),
    floorWood: std({ map: woodFloorTex, roughness: 0.58, metalness: 0.02 }),
    floorWalnut: std({ map: walnutTex, roughness: 0.5 }),
    deckWood: std({ map: deckTex, roughness: 0.68 }),
    tatami: std({ map: makeTatamiTexture(), roughness: 0.95 }),
    stoneFloor: std({ map: makeTravertineTexture(), roughness: 0.55 }),
    gravel: std({ map: makeGravelTexture(), roughness: 1.0 }),
    rugCream: std({ map: makeRugTexture('#b7a383', '#ede6d8'), roughness: 1 }),
    rugOcean: std({ map: makeRugTexture('#2b5b73', '#dce6ea'), roughness: 1 }),
    rugSand: std({ map: makeRugTexture('#9b8666', '#e5dcc9'), roughness: 1 }),
    fabricWhite: fabric('#f5f2ec', fabricBump),
    fabricCream: fabric('#ebe3d3', fabricBump),
    fabricBlue: fabric('#3b6b85', fabricBump),
    fabricSage: fabric('#879b84', fabricBump),
    fabricTerracotta: fabric('#c07b58', fabricBump),
    fabricNavy: fabric('#233d52', fabricBump),
    fabricTaupe: fabric('#b6a58f', fabricBump),
    sheer: new THREE.MeshStandardMaterial({
      color: '#faf7f0',
      roughness: 0.9,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    leatherDark: std({ color: '#2c2b29', roughness: 0.48, metalness: 0.05 }),
    leatherCognac: std({ color: '#9c5f37', roughness: 0.52, metalness: 0.05 }),
    woodOak: std({ map: oakTex, roughness: 0.56 }),
    woodWalnut: std({ map: walnutTex, roughness: 0.5 }),
    woodHinoki: std({ map: hinokiTex, roughness: 0.62 }),
    marble: new THREE.MeshPhysicalMaterial({
      map: marbleTex,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.8,
    }),
    marbleDark: new THREE.MeshPhysicalMaterial({
      color: '#3d4247',
      roughness: 0.24,
      clearcoat: 0.4,
      envMapIntensity: 0.8,
    }),
    travertine: std({ color: '#d9cfbe', roughness: 0.78 }),
    brass: std({ color: '#c8a35b', metalness: 0.88, roughness: 0.26, envMapIntensity: 1.25 }),
    chrome: std({ color: '#d5d9dc', metalness: 0.92, roughness: 0.18, envMapIntensity: 1.2 }),
    blackMetal: std({ color: '#24272a', metalness: 0.62, roughness: 0.38 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#d9eef5',
      transparent: true,
      opacity: 0.2,
      roughness: 0.05,
      metalness: 0.1,
      envMapIntensity: 1.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    glassFrosted: new THREE.MeshPhysicalMaterial({
      color: '#eef4f5',
      transparent: true,
      opacity: 0.45,
      roughness: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    mirror: std({ color: '#e8f0f5', metalness: 0.96, roughness: 0.05, envMapIntensity: 1.8 }),
    screenDark: std({ color: '#11181f', roughness: 0.16, metalness: 0.35 }),
    laptopScreen: new THREE.MeshBasicMaterial({ map: makeLaptopTexture() }),
    bulbWarm: std({ color: '#fff3d6', emissive: '#ffc46b', emissiveIntensity: 1.4, roughness: 0.4 }),
    ledWarm: std({ color: '#ffe7b3', emissive: '#ffb85c', emissiveIntensity: 0.9, roughness: 0.5 }),
    ledCool: std({ color: '#c4f4ff', emissive: '#4fd8ff', emissiveIntensity: 0.6, roughness: 0.4 }),
    fireGlow: std({ color: '#ffb347', emissive: '#ff6a1a', emissiveIntensity: 2.0, roughness: 0.6 }),
    paperShade: std({
      color: '#f7ecd2',
      emissive: '#ffbe66',
      emissiveIntensity: 0.35,
      roughness: 0.9,
    }),
    ceramicWhite: std({ color: '#f7f5f0', roughness: 0.22, envMapIntensity: 0.9 }),
    ceramicDark: std({ color: '#33312e', roughness: 0.45 }),
    ceramicGreen: std({ color: '#7f9482', roughness: 0.4 }),
    potStone: std({ color: '#cfc8bc', roughness: 0.85 }),
    soil: std({ color: '#3c2e22', roughness: 1 }),
    leaf1: std({ color: '#3f6b47', roughness: 0.72 }),
    leaf2: std({ color: '#588456', roughness: 0.7 }),
    leaf3: std({ color: '#2d5238', roughness: 0.76 }),
    bamboo: std({ color: '#7c9a52', roughness: 0.62 }),
    rock: std({ color: '#8a887f', roughness: 0.95 }),
    poolTile: std({ color: '#5db4c4', roughness: 0.35, metalness: 0.05 }),
    art: [makeArtTexture(0), makeArtTexture(1), makeArtTexture(2)].map(
      (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }),
    ),
    books: ['#7b3f35', '#294c60', '#b89a5e', '#465c44', '#d9d0bf', '#2d2d2f', '#8b6b4c'].map((c) =>
      std({ color: c, roughness: 0.75 }),
    ),
  }
}

/** 供米制几何体快速创建网格的辅助函数（记录原材质以支持白模切换） */
export function tagOriginalMaterial(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.originalMaterial = mesh.material
  return mesh
}

export function rbox(
  w: number,
  h: number,
  d: number,
  radius: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const r = Math.max(0.004, Math.min(radius, w * 0.48, h * 0.48, d * 0.48))
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return tagOriginalMaterial(mesh)
}

export function box(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return tagOriginalMaterial(mesh)
}

export function cyl(
  rt: number,
  rb: number,
  h: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  segments = 28,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), mat)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return tagOriginalMaterial(mesh)
}

export function sphere(r: number, mat: THREE.Material, x = 0, y = 0, z = 0, scaleY = 1): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat)
  mesh.position.set(x, y, z)
  mesh.scale.y = scaleY
  mesh.castShadow = true
  mesh.receiveShadow = true
  return tagOriginalMaterial(mesh)
}

export function makeGroup(x = 0, y = 0, z = 0, ry = 0): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  return g
}

export function addAll(parent: THREE.Object3D, children: THREE.Object3D[]): THREE.Object3D {
  children.forEach((c) => parent.add(c))
  return parent
}

export function disposeObject3D(
  root: THREE.Object3D,
  sharedMaterials?: Set<THREE.Material>,
  sharedTextures?: Set<THREE.Texture>,
): void {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      geometries.add(obj.geometry)
      const orig = obj.userData.originalMaterial as THREE.Material | THREE.Material[] | undefined
      const rawMats = orig ? (Array.isArray(orig) ? orig : [orig]) : Array.isArray(obj.material) ? obj.material : [obj.material]
      rawMats.forEach((m) => {
        if (!m || m === sharedClayMaterial || m === sharedClayGlassMaterial) return
        if (sharedMaterials?.has(m)) return
        materials.add(m)
        for (const value of Object.values(m)) {
          if (value instanceof THREE.Texture) textures.add(value)
        }
      })
    }
  })
  geometries.forEach((g) => g.dispose())
  textures.forEach((t) => {
    if (!sharedTextures?.has(t)) t.dispose()
  })
  materials.forEach((m) => m.dispose())
}

export function getLibraryResources(lib: Materials): {
  materials: Set<THREE.Material>
  textures: Set<THREE.Texture>
} {
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()
  const collectMat = (m: THREE.Material) => {
    materials.add(m)
    for (const value of Object.values(m)) {
      if (value instanceof THREE.Texture) textures.add(value)
    }
  }
  for (const value of Object.values(lib)) {
    if (Array.isArray(value)) value.forEach(collectMat)
    else if (value instanceof THREE.Material) collectMat(value)
  }
  return { materials, textures }
}

export function disposeLibraryResources(lib: Materials): void {
  const { materials, textures } = getLibraryResources(lib)
  textures.forEach((t) => t.dispose())
  materials.forEach((m) => m.dispose())
}

export const sharedClayMaterial = new THREE.MeshStandardMaterial({
  color: '#e6e1d8',
  roughness: 0.86,
  metalness: 0.0,
  envMapIntensity: 0.5,
})

export const sharedClayGlassMaterial = new THREE.MeshStandardMaterial({
  color: '#e9eef2',
  transparent: true,
  opacity: 0.1,
  roughness: 0.6,
  depthWrite: false,
})
