import * as THREE from 'three'
import {
  addAll,
  box,
  cyl,
  makeGroup,
  rbox,
  sphere,
  tagOriginalMaterial,
  type Materials,
} from './materials'

/**
 * 通用坐标约定：家具正面朝本地 -Z 方向（靠背在 +Z），底部落地 y=0。
 * 若需让正面朝 +X，设置 rotation.y = -Math.PI / 2；朝 -X 为 +Math.PI / 2；朝 +Z 为 Math.PI。
 */

export function buildBed(
  M: Materials,
  opts: { width?: number; length?: number; accent?: THREE.Material; style?: 'modern' | 'platform' | 'executive' } = {},
): THREE.Group {
  const width = opts.width ?? 2.0
  const len = opts.length ?? 2.12
  const accent = opts.accent ?? M.fabricBlue
  const g = makeGroup()

  if (opts.style === 'platform') {
    // 榻榻米地台 + 内嵌暖光灯带
    addAll(g, [
      rbox(width + 1.3, 0.18, len + 1.1, 0.03, M.woodHinoki, 0, 0.09, 0.12),
      box(width + 1.2, 0.018, 0.02, M.ledWarm, 0, 0.12, -((len + 1.1) / 2) + 0.05),
      rbox(width, 0.24, len, 0.07, M.fabricWhite, 0, 0.3, 0),
      rbox(width + 0.05, 0.1, len * 0.72, 0.04, M.fabricCream, 0, 0.46, -len * 0.13),
      rbox(width + 0.08, 0.035, 0.46, 0.015, accent, 0, 0.53, -len * 0.27),
    ])
    // 靠垫 + 抱枕
    for (const sx of [-1, 1]) {
      const p1 = rbox(width * 0.44, 0.16, 0.56, 0.07, M.fabricWhite, sx * width * 0.23, 0.56, len / 2 - 0.34)
      p1.rotation.x = 0.32
      const p2 = rbox(0.48, 0.12, 0.46, 0.06, accent, sx * width * 0.21, 0.58, len / 2 - 0.6)
      p2.rotation.x = 0.5
      g.add(p1, p2)
    }
    // 低矮床头背景 + 竖向木格栅（标记为可随相机自动淡化的室内背景墙）
    const headboardMeshes: THREE.Mesh[] = []
    const backBoard = rbox(width + 2.4, 2.3, 0.08, 0.02, M.woodHinoki, 0, 1.15, len / 2 + 0.62)
    headboardMeshes.push(backBoard)
    g.add(backBoard)
    const slatCount = 34
    for (let i = 0; i < slatCount; i++) {
      const x = -(width + 2.2) / 2 + (i * (width + 2.2)) / (slatCount - 1)
      const slat = box(0.045, 2.3, 0.06, M.woodWalnut, x, 1.15, len / 2 + 0.56)
      headboardMeshes.push(slat)
      g.add(slat)
    }
    g.userData.headboardMeshes = headboardMeshes
  } else {
    // 高脚软包床架
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        g.add(cyl(0.03, 0.025, 0.1, M.brass, sx * (width / 2 - 0.08), 0.05, sz * (len / 2 - 0.08)))
      }
    }
    addAll(g, [
      rbox(width + 0.18, 0.26, len + 0.12, 0.06, M.woodWalnut, 0, 0.21, 0),
      rbox(width, 0.25, len, 0.08, M.fabricWhite, 0, 0.46, 0),
      rbox(width + 0.06, 0.12, len * 0.72, 0.05, M.fabricWhite, 0, 0.6, -len * 0.13),
      rbox(width + 0.08, 0.08, 0.4, 0.035, M.fabricCream, 0, 0.66, len * 0.19),
      rbox(width + 0.1, 0.045, 0.5, 0.02, accent, 0, 0.68, -len * 0.27),
      // 软包床头板
      rbox(width + 0.95, 1.1, 0.14, 0.06, opts.style === 'executive' ? M.fabricNavy : M.fabricTaupe, 0, 0.8, len / 2 + 0.1),
      // 床尾凳
      rbox(width * 0.78, 0.13, 0.46, 0.05, M.leatherCognac, 0, 0.42, -len / 2 - 0.38),
    ])
    for (const sx of [-1, 1]) {
      g.add(cyl(0.02, 0.02, 0.36, M.blackMetal, sx * width * 0.3, 0.18, -len / 2 - 0.38))
      const p1 = rbox(width * 0.42, 0.16, 0.54, 0.07, M.fabricWhite, sx * width * 0.23, 0.75, len / 2 - 0.32)
      p1.rotation.x = 0.3
      const p2 = rbox(0.46, 0.12, 0.44, 0.06, accent, sx * width * 0.2, 0.74, len / 2 - 0.58)
      p2.rotation.x = 0.48
      g.add(p1, p2)
    }
    if (opts.style === 'executive') {
      // 黄铜竖向嵌条
      for (let i = -4; i <= 4; i++) {
        g.add(box(0.016, 1.05, 0.01, M.brass, i * 0.42, 0.8, len / 2 + 0.025))
      }
    }
  }

  return g
}

export function buildNightstand(M: Materials, x: number, z: number): THREE.Group {
  const g = makeGroup(x, 0, z)
  addAll(g, [
    rbox(0.55, 0.42, 0.46, 0.035, M.woodWalnut, 0, 0.29, 0),
    box(0.44, 0.012, 0.015, M.brass, 0, 0.31, -0.232),
    cyl(0.012, 0.012, 0.08, M.brass, -0.21, 0.04, -0.16),
    cyl(0.012, 0.012, 0.08, M.brass, 0.21, 0.04, -0.16),
    cyl(0.012, 0.012, 0.08, M.brass, -0.21, 0.04, 0.16),
    cyl(0.012, 0.012, 0.08, M.brass, 0.21, 0.04, 0.16),
    // 台灯
    cyl(0.09, 0.1, 0.025, M.marble, -0.1, 0.51, 0.04),
    cyl(0.012, 0.012, 0.34, M.brass, -0.1, 0.69, 0.04),
    cyl(0.16, 0.2, 0.24, M.paperShade, -0.1, 0.88, 0.04, 32),
    sphere(0.045, M.bulbWarm, -0.1, 0.86, 0.04),
    // 书和杯子
    rbox(0.18, 0.03, 0.24, 0.006, M.books[0], 0.12, 0.515, -0.05),
    cyl(0.035, 0.03, 0.08, M.ceramicWhite, 0.14, 0.56, 0.12),
  ])
  return g
}

export function buildSofa(
  M: Materials,
  length = 2.4,
  mat: THREE.Material = M.fabricCream,
  accent: THREE.Material = M.fabricBlue,
): THREE.Group {
  const g = makeGroup()
  const seats = length > 2.5 ? 3 : 2
  const innerW = length - 0.4
  const seatW = innerW / seats

  addAll(g, [
    rbox(length - 0.1, 0.1, 0.84, 0.04, M.woodWalnut, 0, 0.09, 0),
    rbox(length, 0.5, 0.22, 0.07, mat, 0, 0.56, 0.36),
    rbox(0.2, 0.46, 0.94, 0.06, mat, -(length / 2 - 0.1), 0.36, 0),
    rbox(0.2, 0.46, 0.94, 0.06, mat, length / 2 - 0.1, 0.36, 0),
  ])
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(cyl(0.022, 0.018, 0.08, M.brass, sx * (length / 2 - 0.12), 0.04, sz * 0.38))
    }
  }
  for (let i = 0; i < seats; i++) {
    const x = -innerW / 2 + seatW * (i + 0.5)
    const seat = rbox(seatW - 0.03, 0.22, 0.76, 0.07, mat, x, 0.26, -0.03)
    const back = rbox(seatW - 0.04, 0.38, 0.18, 0.07, mat, x, 0.57, 0.22)
    back.rotation.x = 0.12
    g.add(seat, back)
  }
  const p1 = rbox(0.4, 0.4, 0.13, 0.05, accent, -innerW / 2 + 0.22, 0.6, 0.1)
  p1.rotation.z = 0.2
  p1.rotation.x = 0.25
  const p2 = rbox(0.38, 0.38, 0.13, 0.05, M.fabricTerracotta, innerW / 2 - 0.25, 0.59, 0.1)
  p2.rotation.z = -0.18
  p2.rotation.x = 0.22
  g.add(p1, p2)
  return g
}

export function buildCoffeeTable(M: Materials, w = 1.2, d = 0.75): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    rbox(w, 0.06, d, 0.025, M.travertine, 0, 0.38, 0),
    cyl(0.14, 0.18, 0.34, M.travertine, -w * 0.26, 0.17, 0),
    cyl(0.14, 0.18, 0.34, M.travertine, w * 0.26, 0.17, 0),
    // 桌面陈设：书、托盘、花瓶
    rbox(0.3, 0.035, 0.24, 0.006, M.books[1], -w * 0.22, 0.43, 0.08),
    rbox(0.26, 0.03, 0.21, 0.006, M.books[2], -w * 0.21, 0.46, 0.08),
    cyl(0.16, 0.16, 0.02, M.woodWalnut, w * 0.2, 0.42, -0.04),
    cyl(0.06, 0.045, 0.18, M.ceramicGreen, w * 0.18, 0.51, -0.04),
  ])
  // 枝叶
  const stem = cyl(0.006, 0.006, 0.32, M.leaf3, w * 0.18, 0.72, -0.04)
  stem.rotation.z = 0.22
  g.add(stem)
  for (let i = 0; i < 5; i++) {
    const leaf = sphere(0.055, M.leaf2, w * 0.18 + (i - 2) * 0.035, 0.72 + i * 0.035, -0.04 + (i % 2) * 0.04, 0.4)
    leaf.scale.x = 1.6
    g.add(leaf)
  }
  return g
}

export function buildFloorLamp(M: Materials): THREE.Group {
  const g = makeGroup()
  const shadeMat = M.paperShade.clone()
  shadeMat.side = THREE.DoubleSide
  addAll(g, [
    cyl(0.2, 0.22, 0.03, M.marble, 0, 0.015, 0),
    cyl(0.013, 0.013, 1.48, M.brass, 0, 0.78, 0),
    cyl(0.21, 0.26, 0.34, shadeMat, 0, 1.52, 0, 32),
    sphere(0.055, M.bulbWarm, 0, 1.48, 0),
  ])
  return g
}

export function buildArtFrame(M: Materials, w = 1.2, h = 1.5, variant = 0): THREE.Group {
  const g = makeGroup()
  // 画框面朝 -Z，挂在墙面时背面贴墙
  addAll(g, [
    box(w + 0.07, h + 0.07, 0.04, M.brass, 0, 0, 0),
    box(w, h, 0.046, M.trim, 0, 0, 0.002),
    tagOriginalMaterial(new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.92), M.art[variant % 3])),
  ])
  const artMesh = g.children[2] as THREE.Mesh
  artMesh.position.z = -0.026
  artMesh.rotation.y = Math.PI // PlaneGeometry 默认面朝 +Z，翻到 -Z
  artMesh.castShadow = false
  return g
}

export function buildCurtainPanel(M: Materials, width: number, height: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height, 64, 1)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, Math.sin(x * 26) * 0.055 + Math.sin(x * 11) * 0.02)
  }
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(geo, M.sheer)
  mesh.castShadow = false
  mesh.receiveShadow = true
  mesh.userData.noWhiteModel = true
  return mesh
}

export function buildRug(M: Materials, w: number, d: number, mat: THREE.Material): THREE.Mesh {
  const mesh = box(w, 0.012, d, mat, 0, 0.006, 0)
  mesh.castShadow = false
  void M
  return mesh
}

export function buildPendantCluster(M: Materials, count = 5): THREE.Group {
  const g = makeGroup()
  g.add(cyl(0.28, 0.28, 0.03, M.brass, 0, 0.58, 0))
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const radius = i === 0 ? 0 : 0.18
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    const drop = 0.22 + (i % 3) * 0.12
    g.add(cyl(0.004, 0.004, drop, M.blackMetal, x, 0.58 - drop / 2, z, 8))
    const globe = sphere(0.085, M.bulbWarm, x, 0.58 - drop - 0.05, z)
    globe.castShadow = false
    g.add(globe)
  }
  return g
}

export function buildChandelierRing(M: Materials, radius = 0.95, bulbs = 28): THREE.Group {
  const g = makeGroup()
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.022, 12, 72), M.brass)
  ring.rotation.x = Math.PI / 2
  tagOriginalMaterial(ring)
  g.add(ring)
  for (let i = 0; i < bulbs; i++) {
    const a = (i / bulbs) * Math.PI * 2
    const b = sphere(0.032, M.bulbWarm, Math.cos(a) * radius, -0.05, Math.sin(a) * radius)
    b.castShadow = false
    g.add(b)
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    g.add(cyl(0.003, 0.003, 0.65, M.brass, Math.cos(a) * radius * 0.8, 0.32, Math.sin(a) * radius * 0.8, 6))
  }
  return g
}

export function buildBathtub(M: Materials, wood = false): THREE.Group {
  const g = makeGroup()
  if (wood) {
    // 桧木深泡方缸（四壁围合中空 + 水面）
    const w = 1.35
    const h = 0.74
    const t = 0.085
    addAll(g, [
      box(w, 0.06, w, M.woodHinoki, 0, 0.03, 0),
      box(w, h, t, M.woodHinoki, 0, h / 2, -(w - t) / 2),
      box(w, h, t, M.woodHinoki, 0, h / 2, (w - t) / 2),
      box(t, h, w - t * 2, M.woodHinoki, -(w - t) / 2, h / 2, 0),
      box(t, h, w - t * 2, M.woodHinoki, (w - t) / 2, h / 2, 0),
    ])
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(w - t * 2, w - t * 2),
      new THREE.MeshPhysicalMaterial({ color: '#7cc7d6', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.86 }),
    )
    water.rotation.x = -Math.PI / 2
    water.position.y = h - 0.12
    water.userData.noWhiteModel = true
    tagOriginalMaterial(water)
    g.add(water)
    // 竹制浴架 + 茶杯
    addAll(g, [
      rbox(0.24, 0.025, w + 0.04, 0.008, M.woodWalnut, 0, h + 0.012, 0),
      cyl(0.04, 0.035, 0.07, M.ceramicGreen, 0, h + 0.06, 0.2),
    ])
    return g
  }

  // 独立椭圆石材浴缸：Lathe 旋转成型后拉伸长轴
  const profile = [
    new THREE.Vector2(0.02, 0.04),
    new THREE.Vector2(0.44, 0.04),
    new THREE.Vector2(0.54, 0.16),
    new THREE.Vector2(0.6, 0.38),
    new THREE.Vector2(0.62, 0.56),
    new THREE.Vector2(0.59, 0.59),
    new THREE.Vector2(0.55, 0.54),
    new THREE.Vector2(0.48, 0.22),
    new THREE.Vector2(0.02, 0.16),
  ]
  const tubMat = M.ceramicWhite.clone()
  tubMat.side = THREE.DoubleSide
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(profile, 56), tubMat)
  lathe.scale.set(1.52, 1, 0.95)
  lathe.castShadow = true
  lathe.receiveShadow = true
  tagOriginalMaterial(lathe)
  g.add(lathe)

  const waterGeo = new THREE.CircleGeometry(0.52, 48)
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.MeshPhysicalMaterial({ color: '#a9dce6', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.88 }),
  )
  water.rotation.x = -Math.PI / 2
  water.scale.set(1.52, 0.95, 1)
  water.position.y = 0.45
  water.userData.noWhiteModel = true
  tagOriginalMaterial(water)
  g.add(water)

  // 落地黄铜龙头
  const filler = makeGroup(1.06, 0, 0)
  addAll(filler, [
    cyl(0.07, 0.08, 0.03, M.brass, 0, 0.015, 0),
    cyl(0.022, 0.022, 0.9, M.brass, 0, 0.45, 0),
    cyl(0.018, 0.018, 0.28, M.brass, -0.12, 0.88, 0).rotateZ(Math.PI / 2),
  ])
  filler.children[2].position.set(-0.12, 0.88, 0)
  g.add(filler)
  return g
}

export function buildTVConsole(M: Materials, width = 2.8): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    rbox(width, 0.48, 0.5, 0.03, M.woodWalnut, 0, 0.3, 0),
    box(width * 0.96, 0.01, 0.01, M.brass, 0, 0.32, -0.252),
  ])
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(cyl(0.014, 0.014, 0.08, M.blackMetal, sx * (width / 2 - 0.12), 0.04, sz * 0.2))
    }
  }
  // 电视屏幕（朝 -Z）
  const tvW = Math.min(width * 0.58, 1.55)
  const tv = box(tvW, tvW * 0.56, 0.035, M.screenDark, 0, 1.12, 0.08)
  const screenGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(tvW * 0.96, tvW * 0.52),
    new THREE.MeshStandardMaterial({ color: '#132d3f', emissive: '#1c4b66', emissiveIntensity: 0.25, roughness: 0.2 }),
  )
  screenGlow.rotation.y = Math.PI
  screenGlow.position.set(0, 1.12, 0.06)
  screenGlow.userData.noWhiteModel = true
  tagOriginalMaterial(screenGlow)
  g.add(tv, screenGlow, cyl(0.02, 0.05, 0.3, M.blackMetal, 0, 0.68, 0.08))

  // 胶囊咖啡机与摆件
  const machine = makeGroup(width * 0.36, 0.54, 0)
  addAll(machine, [
    rbox(0.2, 0.32, 0.28, 0.04, M.blackMetal, 0, 0.16, 0),
    rbox(0.14, 0.03, 0.14, 0.01, M.chrome, 0, 0.02, -0.14),
    cyl(0.03, 0.025, 0.06, M.ceramicWhite, 0, 0.06, -0.14),
  ])
  const vase = cyl(0.05, 0.075, 0.28, M.ceramicWhite, -width * 0.36, 0.68, 0)
  g.add(machine, vase)
  return g
}

export function buildVanity(M: Materials, width = 2.2): THREE.Group {
  const g = makeGroup()
  // 背面贴 +Z 墙面，镜面朝向 -Z
  addAll(g, [
    rbox(width, 0.5, 0.58, 0.03, M.woodWalnut, 0, 0.56, 0),
    box(0.01, 0.46, 0.58, M.blackMetal, 0, 0.56, 0),
    rbox(width + 0.04, 0.055, 0.64, 0.018, M.marble, 0, 0.84, -0.02),
  ])
  const basins = width > 1.4 ? [-width * 0.24, width * 0.24] : [0]
  for (const bx of basins) {
    const basin = cyl(0.23, 0.18, 0.11, M.ceramicWhite, bx, 0.92, -0.06, 36)
    basin.scale.z = 0.78
    g.add(basin)
    // 龙头
    g.add(cyl(0.016, 0.016, 0.28, M.brass, bx, 1.0, 0.16))
    const spout = cyl(0.012, 0.012, 0.16, M.brass, bx, 1.13, 0.09)
    spout.rotation.x = Math.PI / 2
    g.add(spout)
    // 圆镜 + 背光环
    const mirrorCircle = new THREE.Mesh(new THREE.CircleGeometry(0.38, 40), M.mirror)
    mirrorCircle.rotation.y = Math.PI
    mirrorCircle.position.set(bx, 1.62, 0.3)
    tagOriginalMaterial(mirrorCircle)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.012, 10, 48), M.ledWarm)
    ring.position.set(bx, 1.62, 0.305)
    tagOriginalMaterial(ring)
    g.add(mirrorCircle, ring)
  }
  // 毛巾与洗护瓶
  addAll(g, [
    rbox(0.24, 0.06, 0.18, 0.02, M.fabricWhite, -width * 0.4, 0.9, -0.05),
    cyl(0.025, 0.025, 0.12, M.ceramicGreen, width * 0.4, 0.93, 0.1),
    cyl(0.02, 0.02, 0.09, M.ceramicDark, width * 0.4 - 0.07, 0.915, 0.12),
  ])
  return g
}

export function buildShower(M: Materials, w = 1.2, d = 1.3): THREE.Group {
  const g = makeGroup()
  // 背墙在 +Z 一侧，玻璃门在 -Z
  const glassSide = box(0.016, 2.15, d, M.glass, -w / 2, 1.1, 0)
  const glassFront = box(w * 0.72, 2.15, 0.016, M.glass, -w * 0.14, 1.1, -d / 2)
  glassSide.castShadow = false
  glassFront.castShadow = false
  glassSide.userData.isGlass = true
  glassFront.userData.isGlass = true
  addAll(g, [
    rbox(w, 0.05, d, 0.015, M.marble, 0, 0.025, 0),
    glassSide,
    glassFront,
    box(0.022, 2.16, 0.022, M.blackMetal, -w / 2, 1.1, -d / 2),
    box(w, 0.025, 0.025, M.blackMetal, 0, 2.17, -d / 2),
    // 顶喷花洒
    cyl(0.12, 0.12, 0.016, M.chrome, 0.1, 2.12, 0.15, 28),
    cyl(0.01, 0.01, 0.4, M.chrome, 0.1, 2.13, 0.34).rotateX(Math.PI / 2),
  ])
  g.children[g.children.length - 1].position.set(0.1, 2.13, 0.3)
  // 壁龛与洗护瓶
  g.add(rbox(0.6, 0.36, 0.08, 0.01, M.marbleDark, 0.1, 1.35, d / 2 - 0.06))
  g.add(cyl(0.03, 0.03, 0.13, M.ceramicWhite, -0.05, 1.6, d / 2 - 0.08))
  g.add(cyl(0.03, 0.03, 0.11, M.ceramicGreen, 0.08, 1.59, d / 2 - 0.08))
  return g
}

export function buildToilet(M: Materials): THREE.Group {
  const g = makeGroup()
  const body = rbox(0.38, 0.34, 0.56, 0.14, M.ceramicWhite, 0, 0.2, -0.05)
  const lid = rbox(0.4, 0.055, 0.58, 0.025, M.ceramicWhite, 0, 0.39, -0.05)
  const tank = rbox(0.42, 0.68, 0.18, 0.04, M.ceramicWhite, 0, 0.34, 0.3)
  const flush = rbox(0.18, 0.1, 0.01, 0.01, M.brass, 0, 0.58, 0.206)
  g.add(body, lid, tank, flush)
  return g
}

export function buildDiningSet(
  M: Materials,
  opts: { w?: number; d?: number; chairs?: number; topMat?: THREE.Material; chairMat?: THREE.Material } = {},
): THREE.Group {
  const w = opts.w ?? 1.9
  const d = opts.d ?? 1.05
  const count = opts.chairs ?? 4
  const topMat = opts.topMat ?? M.marble
  const chairMat = opts.chairMat ?? M.leatherCognac
  const g = makeGroup()

  addAll(g, [
    rbox(w, 0.06, d, 0.03, topMat, 0, 0.75, 0),
    cyl(0.16, 0.24, 0.72, M.blackMetal, -w * 0.28, 0.36, 0),
    cyl(0.16, 0.24, 0.72, M.blackMetal, w * 0.28, 0.36, 0),
  ])

  const makeChair = () => {
    const c = makeGroup()
    addAll(c, [
      rbox(0.46, 0.08, 0.46, 0.03, chairMat, 0, 0.45, 0),
      rbox(0.46, 0.48, 0.07, 0.03, chairMat, 0, 0.72, 0.21),
    ])
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        c.add(cyl(0.012, 0.01, 0.42, M.blackMetal, sx * 0.19, 0.21, sz * 0.19))
      }
    }
    return c
  }

  const perSide = Math.max(1, Math.floor(count / 2))
  for (let i = 0; i < perSide; i++) {
    const x = count <= 2 ? 0 : -w * 0.32 + (i * (w * 0.64)) / (perSide - 1)
    const front = makeChair()
    front.position.set(x, 0, -d / 2 - 0.32)
    front.rotation.y = Math.PI // 面朝 +Z 桌面
    g.add(front)
    const back = makeChair()
    back.position.set(x, 0, d / 2 + 0.32)
    g.add(back)
    // 餐具
    for (const pz of [-d * 0.26, d * 0.26]) {
      g.add(cyl(0.14, 0.13, 0.016, M.ceramicWhite, x, 0.79, pz, 24))
      const glass = cyl(0.03, 0.025, 0.12, M.glass, x + 0.2, 0.84, pz * 1.1, 16)
      glass.castShadow = false
      g.add(glass)
    }
  }
  // 中央水壶与花器
  g.add(cyl(0.055, 0.07, 0.24, M.glass, 0, 0.9, 0, 20), cyl(0.045, 0.06, 0.2, M.ceramicWhite, 0.18, 0.88, 0, 20))
  return g
}

export function buildOfficeDesk(M: Materials): THREE.Group {
  const g = makeGroup()
  // 桌面主方向沿 X，椅子在 +Z 侧面向 -Z 窗景
  addAll(g, [
    rbox(2.05, 0.06, 0.92, 0.02, M.woodWalnut, 0, 0.75, 0),
    rbox(1.2, 0.012, 0.56, 0.004, M.leatherDark, -0.15, 0.785, -0.04),
    rbox(0.52, 0.68, 0.84, 0.02, M.woodWalnut, -0.7, 0.35, 0),
    box(0.06, 0.72, 0.84, M.blackMetal, 0.94, 0.36, 0),
    // 笔记本电脑
    rbox(0.38, 0.018, 0.26, 0.006, M.chrome, -0.1, 0.795, -0.08),
  ])
  const lidGroup = makeGroup(-0.1, 0.8, -0.2)
  lidGroup.rotation.x = -0.28
  const lidBack = rbox(0.38, 0.25, 0.012, 0.006, M.chrome, 0, 0.12, 0)
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), M.laptopScreen)
  screen.position.set(0, 0.125, 0.007)
  tagOriginalMaterial(screen)
  screen.userData.noWhiteModel = true
  lidGroup.add(lidBack, screen)
  g.add(lidGroup)

  // 台灯
  const lamp = makeGroup(0.72, 0.78, 0.12)
  addAll(lamp, [
    cyl(0.09, 0.1, 0.02, M.brass, 0, 0.01, 0),
    cyl(0.008, 0.008, 0.42, M.brass, 0, 0.22, 0),
  ])
  const arm = cyl(0.007, 0.007, 0.26, M.brass, -0.1, 0.44, 0)
  arm.rotation.z = Math.PI / 3
  const shade = cyl(0.06, 0.09, 0.12, M.brass, -0.21, 0.45, 0)
  shade.rotation.z = -0.9
  lamp.add(arm, shade)
  g.add(lamp)

  // 文件、笔筒、水杯
  addAll(g, [
    rbox(0.24, 0.025, 0.32, 0.004, M.books[4], 0.45, 0.795, 0.05),
    cyl(0.04, 0.04, 0.1, M.blackMetal, -0.45, 0.83, -0.2),
    cyl(0.035, 0.03, 0.1, M.glass, 0.32, 0.83, -0.16, 16),
  ])

  // 人体工学皮椅（面朝 -Z）
  const chair = makeGroup(0, 0, 0.78)
  addAll(chair, [
    rbox(0.54, 0.1, 0.52, 0.04, M.leatherDark, 0, 0.5, 0),
    rbox(0.5, 0.62, 0.09, 0.04, M.leatherDark, 0, 0.88, 0.24),
    rbox(0.42, 0.14, 0.1, 0.04, M.leatherDark, 0, 1.25, 0.23),
    rbox(0.05, 0.04, 0.42, 0.015, M.blackMetal, -0.3, 0.68, 0),
    rbox(0.05, 0.04, 0.42, 0.015, M.blackMetal, 0.3, 0.68, 0),
    cyl(0.03, 0.03, 0.36, M.chrome, 0, 0.3, 0),
  ])
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    const leg = cyl(0.014, 0.014, 0.32, M.blackMetal, Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14)
    leg.rotation.z = Math.PI / 2
    leg.rotation.y = -a
    chair.add(leg)
  }
  g.add(chair)
  return g
}

export function buildBookshelf(M: Materials, length = 3.0, height = 2.3): THREE.Group {
  const g = makeGroup()
  const depth = 0.36
  addAll(g, [
    box(length, 0.04, depth, M.woodWalnut, 0, 0.02, 0),
    box(length, 0.04, depth, M.woodWalnut, 0, height, 0),
    box(0.04, height, depth, M.woodWalnut, -length / 2, height / 2, 0),
    box(0.04, height, depth, M.woodWalnut, length / 2, height / 2, 0),
    box(length, height, 0.03, M.woodWalnut, 0, height / 2, depth / 2 - 0.015),
  ])
  const shelves = 5
  let seed = 17
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let s = 1; s < shelves; s++) {
    const y = (height / shelves) * s
    g.add(box(length, 0.03, depth, M.woodWalnut, 0, y, 0))
    let cursor = -length / 2 + 0.08
    while (cursor < length / 2 - 0.15) {
      if (rand() > 0.86) {
        // 留空放陶罐
        g.add(cyl(0.06, 0.045, 0.2, M.ceramicGreen, cursor + 0.1, y + 0.115, -0.02))
        cursor += 0.28
        continue
      }
      const bw = 0.035 + rand() * 0.035
      const bh = 0.22 + rand() * 0.14
      const book = box(bw, bh, 0.25, M.books[Math.floor(rand() * M.books.length)], cursor + bw / 2, y + 0.015 + bh / 2, -0.03)
      g.add(book)
      cursor += bw + 0.006
    }
  }
  return g
}

export function buildWineCabinet(M: Materials): THREE.Group {
  const g = makeGroup()
  const w = 1.35
  const h = 1.95
  addAll(g, [
    box(w, h, 0.46, M.woodWalnut, 0, h / 2, 0.04),
    rbox(w + 0.1, 0.07, 0.56, 0.015, M.marbleDark, 0, 0.88, -0.02),
    box(w - 0.08, 0.01, 0.02, M.ledWarm, 0, 1.82, -0.16),
  ])
  // 上部玻璃酒柜
  const glass = box(w - 0.08, 0.96, 0.015, M.glass, 0, 1.4, -0.2)
  glass.castShadow = false
  glass.userData.isGlass = true
  g.add(glass)
  for (let s = 0; s < 3; s++) {
    const y = 0.96 + s * 0.3
    g.add(box(w - 0.08, 0.02, 0.4, M.woodWalnut, 0, y, 0))
    for (let b = 0; b < 5; b++) {
      const bx = -w * 0.38 + b * (w * 0.19)
      const bottleMat = b % 2 === 0 ? M.leaf3 : M.ceramicDark
      const body = cyl(0.035, 0.035, 0.2, bottleMat, bx, y + 0.11, 0.02, 14)
      const neck = cyl(0.014, 0.02, 0.09, bottleMat, bx, y + 0.25, 0.02, 12)
      g.add(body, neck)
    }
  }
  // 下部抽屉 + 台面咖啡机
  g.add(rbox(0.26, 0.36, 0.3, 0.03, M.blackMetal, -0.32, 1.1, -0.04))
  for (let i = 0; i < 3; i++) {
    g.add(cyl(0.035, 0.03, 0.065, M.ceramicWhite, 0.2 + i * 0.12, 0.95, -0.06))
  }
  return g
}

export function buildPlant(M: Materials, scale = 1): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    cyl(0.24, 0.18, 0.42, M.potStone, 0, 0.21, 0),
    cyl(0.22, 0.22, 0.02, M.soil, 0, 0.42, 0),
  ])
  for (let i = 0; i < 11; i++) {
    const angle = (i / 11) * Math.PI * 2 + (i % 3) * 0.2
    const height = 0.75 + (i % 4) * 0.18
    const reach = 0.32 + (i % 3) * 0.08
    const stem = cyl(0.008, 0.01, height * 0.75, M.leaf3, Math.cos(angle) * 0.07, 0.42 + height * 0.32, Math.sin(angle) * 0.07)
    stem.rotation.z = -Math.cos(angle) * 0.32
    stem.rotation.x = Math.sin(angle) * 0.32
    g.add(stem)
    const leaf = sphere(0.18, i % 3 === 0 ? M.leaf2 : M.leaf1, Math.cos(angle) * reach, 0.45 + height * 0.85, Math.sin(angle) * reach)
    leaf.scale.set(0.85, 0.16, 2.2)
    leaf.rotation.y = -angle + Math.PI / 2
    leaf.rotation.x = -0.35 + (i % 3) * 0.12
    g.add(leaf)
  }
  g.scale.setScalar(scale)
  return g
}

export function buildTeaSet(M: Materials): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    rbox(0.56, 0.028, 0.36, 0.01, M.woodWalnut, 0, 0.014, 0),
    sphere(0.075, M.ceramicDark, -0.12, 0.09, 0, 0.85),
    cyl(0.02, 0.03, 0.035, M.ceramicDark, -0.12, 0.155, 0),
  ])
  const spout = cyl(0.012, 0.02, 0.1, M.ceramicDark, -0.03, 0.11, 0)
  spout.rotation.z = -0.8
  g.add(spout)
  for (const [cx, cz] of [
    [0.08, -0.08],
    [0.08, 0.08],
    [0.2, -0.08],
    [0.2, 0.08],
  ]) {
    g.add(cyl(0.03, 0.022, 0.042, M.ceramicGreen, cx, 0.048, cz))
  }
  return g
}

export function buildCushionGroup(M: Materials, mat: THREE.Material = M.fabricSage): THREE.Group {
  const g = makeGroup()
  g.add(cyl(0.28, 0.3, 0.12, mat, 0, 0.06, 0, 32), cyl(0.302, 0.302, 0.018, M.fabricTaupe, 0, 0.06, 0, 32))
  return g
}

export function buildSunLounger(M: Materials): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    box(0.76, 0.06, 1.9, M.woodOak, 0, 0.28, 0),
    rbox(0.68, 0.08, 1.2, 0.03, M.fabricWhite, 0, 0.34, -0.3),
    rbox(0.7, 0.04, 0.34, 0.01, M.fabricBlue, 0, 0.39, -0.55),
  ])
  const back = rbox(0.68, 0.08, 0.72, 0.03, M.fabricWhite, 0, 0.54, 0.58)
  back.rotation.x = -0.62
  const frameBack = box(0.76, 0.04, 0.74, M.woodOak, 0, 0.49, 0.58)
  frameBack.rotation.x = -0.62
  g.add(back, frameBack)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(box(0.05, 0.26, 0.05, M.woodOak, sx * 0.32, 0.13, sz * 0.8))
    }
  }
  return g
}

export function buildParasol(M: Materials): THREE.Group {
  const g = makeGroup()
  const canopyGeo = new THREE.ConeGeometry(1.45, 0.48, 8, 1, true)
  const canopyMat = M.fabricCream.clone()
  canopyMat.side = THREE.DoubleSide
  const canopy = new THREE.Mesh(canopyGeo, canopyMat)
  canopy.position.y = 2.45
  canopy.castShadow = true
  tagOriginalMaterial(canopy)
  addAll(g, [
    cyl(0.3, 0.34, 0.06, M.travertine, 0, 0.03, 0),
    cyl(0.025, 0.025, 2.45, M.woodOak, 0, 1.25, 0, 16),
    canopy,
    sphere(0.04, M.brass, 0, 2.72, 0),
  ])
  return g
}

export function buildStoneLantern(M: Materials): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    box(0.5, 0.1, 0.5, M.rock, 0, 0.05, 0),
    cyl(0.09, 0.12, 0.42, M.rock, 0, 0.3, 0, 12),
    box(0.36, 0.08, 0.36, M.rock, 0, 0.55, 0),
    box(0.24, 0.24, 0.24, M.rock, 0, 0.71, 0),
    box(0.15, 0.16, 0.15, M.bulbWarm, 0, 0.71, 0),
    cyl(0.04, 0.32, 0.22, M.rock, 0, 0.94, 0, 4),
    sphere(0.05, M.rock, 0, 1.08, 0),
  ])
  return g
}

export function buildLatticeScreen(M: Materials, width = 1.6, height = 2.3): THREE.Group {
  const g = makeGroup()
  addAll(g, [
    box(width, 0.06, 0.06, M.woodWalnut, 0, height - 0.03, 0),
    box(width, 0.08, 0.06, M.woodWalnut, 0, 0.04, 0),
    box(0.06, height, 0.06, M.woodWalnut, -width / 2, height / 2, 0),
    box(0.06, height, 0.06, M.woodWalnut, width / 2, height / 2, 0),
  ])
  const bars = Math.floor(width / 0.09)
  for (let i = 1; i < bars; i++) {
    const x = -width / 2 + (i * width) / bars
    g.add(box(0.028, height - 0.1, 0.03, M.woodOak, x, height / 2, 0))
  }
  return g
}

export function buildPaperPendant(M: Materials, radius = 0.24): THREE.Group {
  const g = makeGroup()
  g.add(cyl(0.004, 0.004, 0.5, M.blackMetal, 0, 0.45, 0, 8))
  const lantern = sphere(radius, M.paperShade, 0, 0, 0, 1.2)
  lantern.castShadow = false
  g.add(lantern)
  return g
}

export function buildOutdoorDining(M: Materials): THREE.Group {
  const g = buildDiningSet(M, {
    w: 2.0,
    d: 1.0,
    chairs: 4,
    topMat: M.woodOak,
    chairMat: M.fabricCream,
  })
  return g
}
