import * as THREE from 'three'
import { box, cyl, rbox, type Materials } from './materials'
import {
  buildArtFrame,
  buildBathtub,
  buildBed,
  buildBookshelf,
  buildChandelierRing,
  buildCoffeeTable,
  buildCushionGroup,
  buildCurtainPanel,
  buildDiningSet,
  buildFloorLamp,
  buildLatticeScreen,
  buildNightstand,
  buildOfficeDesk,
  buildPaperPendant,
  buildPendantCluster,
  buildPlant,
  buildRug,
  buildShower,
  buildSofa,
  buildTeaSet,
  buildToilet,
  buildTVConsole,
  buildVanity,
  buildWineCabinet,
  buildOutdoorDining,
} from './furniture'
import {
  buildCityEnvironment,
  buildGardenEnvironment,
  buildOceanEnvironment,
  buildPoolVillaEnvironment,
  type EnvironmentRig,
} from './environments'
import type { RoomId, Vec3Tuple, ViewPresetKey } from '@/types/hotel'

export interface FadeWall {
  mesh: THREE.Mesh
  normal: THREE.Vector3
  material: THREE.MeshStandardMaterial
}

export interface LampLight {
  light: THREE.PointLight
  nightIntensity: number
}

export interface BuiltRoom {
  root: THREE.Group
  interiorGroup: THREE.Group
  outdoorGroup: THREE.Group
  fadeWalls: FadeWall[]
  hotspotAnchors: Map<string, THREE.Vector3>
  presets: Record<ViewPresetKey, Vec3Tuple>
  indoorWidth: number
  indoorDepth: number
  height: number
  lampLights: LampLight[]
  environment: EnvironmentRig
  update: (elapsed: number) => void
}

/** 把室内隔断/门/背景墙注册为随相机方位自动淡化的构件（克隆独立材质避免互相影响） */
function registerFadeGroup(fadeWalls: FadeWall[], obj: THREE.Object3D, nx: number, nz: number): void {
  const normal = new THREE.Vector3(nx, 0, nz).normalize()
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh && !child.userData.isGlass) {
      const origMat = child.material as THREE.MeshStandardMaterial
      const mat = origMat.clone()
      mat.transparent = true
      mat.opacity = 1
      child.material = mat
      child.userData.originalMaterial = mat
      fadeWalls.push({ mesh: child, normal, material: mat })
    }
  })
}

interface ShellOptions {
  floorMat: THREE.Material
  wallMat?: THREE.MeshStandardMaterial
  slidingGap?: { centerX: number; width: number }
}

function buildShell(M: Materials, W: number, D: number, H: number, opts: ShellOptions) {
  const interiorGroup = new THREE.Group()
  const fadeWalls: FadeWall[] = []

  // 地面楼板与建筑底座
  interiorGroup.add(box(W + 0.34, 0.2, D + 0.34, opts.floorMat, 0, -0.1, 0))
  interiorGroup.add(box(W + 0.64, 0.34, D + 0.64, M.marbleDark, 0, -0.37, 0))

  // 景观玻璃幕墙（z = -D/2）
  const winZ = -D / 2
  const mullionCount = Math.max(4, Math.round(W / 1.8))
  for (let i = 0; i <= mullionCount; i++) {
    const x = -W / 2 + (i * W) / mullionCount
    if (opts.slidingGap && Math.abs(x - opts.slidingGap.centerX) < opts.slidingGap.width * 0.42) continue
    interiorGroup.add(box(0.06, H - 0.1, 0.09, M.blackMetal, x, (H - 0.1) / 2 + 0.06, winZ))
  }
  interiorGroup.add(box(W + 0.1, 0.07, 0.14, M.blackMetal, 0, 0.035, winZ))
  // 顶部窄窗框（深色系，不抢画面）
  interiorGroup.add(box(W + 0.06, 0.12, 0.12, M.blackMetal, 0, H - 0.06, winZ))
  interiorGroup.add(box(W, 0.025, 0.025, M.blackMetal, 0, H - 0.05, winZ + 0.24))

  const glassMat = M.glass.clone()
  const addGlassPane = (x1: number, x2: number, z = winZ) => {
    const w = x2 - x1
    if (w <= 0.02) return
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, H - 0.28, 0.016), glassMat)
    pane.position.set((x1 + x2) / 2, (H - 0.28) / 2 + 0.07, z)
    pane.castShadow = false
    pane.userData.isGlass = true
    interiorGroup.add(pane)
  }

  if (opts.slidingGap) {
    const { centerX, width: gapW } = opts.slidingGap
    addGlassPane(-W / 2 + 0.04, centerX - gapW / 2)
    addGlassPane(centerX + gapW / 2, W / 2 - 0.04)
    const doorPanel = box(gapW * 0.95, H - 0.32, 0.02, glassMat, centerX - gapW * 0.52, (H - 0.32) / 2 + 0.07, winZ + 0.08)
    doorPanel.castShadow = false
    doorPanel.userData.isGlass = true
    interiorGroup.add(doorPanel)
    interiorGroup.add(box(gapW * 0.95, 0.045, 0.035, M.blackMetal, centerX - gapW * 0.52, H - 0.23, winZ + 0.08))
    interiorGroup.add(box(W, 0.014, 0.09, M.brass, 0, 0.075, winZ + 0.06))
  } else {
    addGlassPane(-W / 2 + 0.04, W / 2 - 0.04)
  }

  // 两侧落地窗帘
  const curtainW = Math.min(1.05, W * 0.12)
  const curtainH = H - 0.14
  for (const side of [-1, 1]) {
    const curtain = buildCurtainPanel(M, curtainW, curtainH)
    curtain.position.set(side * (W / 2 - curtainW / 2 - 0.06), curtainH / 2 + 0.04, winZ + 0.25)
    interiorGroup.add(curtain)
  }

  const createFadeWall = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    nx: number,
    nz: number,
    baseMat: THREE.MeshStandardMaterial,
  ) => {
    const mat = baseMat.clone()
    mat.transparent = true
    mat.opacity = 1
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    interiorGroup.add(mesh)
    mesh.userData.originalMaterial = mat
    fadeWalls.push({ mesh, normal: new THREE.Vector3(nx, 0, nz), material: mat })
  }

  const wallMat = opts.wallMat ?? M.wall
  createFadeWall(0.18, H, D + 0.36, -W / 2 - 0.09, H / 2, 0, -1, 0, wallMat)
  createFadeWall(0.18, H, D + 0.36, W / 2 + 0.09, H / 2, 0, 1, 0, wallMat)
  createFadeWall(W + 0.36, H, 0.18, 0, H / 2, D / 2 + 0.09, 0, 1, wallMat)

  // 入户门与前墙绑定同步淡化
  const doorGroup = new THREE.Group()
  doorGroup.add(rbox(1.05, 2.25, 0.05, 0.01, M.woodWalnut, 0, 1.125, 0))
  doorGroup.add(box(0.025, 0.24, 0.04, M.brass, 0.38, 1.05, -0.04))
  doorGroup.position.set(-W / 2 + 1.15, 0, D / 2 - 0.03)
  interiorGroup.add(doorGroup)
  registerFadeGroup(fadeWalls, doorGroup, 0, 1)

  return { interiorGroup, fadeWalls }
}

function makeLampLights(interior: THREE.Group, positions: [number, number, number, number][]): LampLight[] {
  return positions.map(([x, y, z, nightIntensity]) => {
    const light = new THREE.PointLight('#ffcb85', nightIntensity * 0.4, 10.5, 1.8)
    light.position.set(x, y, z)
    light.castShadow = false
    interior.add(light)
    return { light, nightIntensity }
  })
}

function addAnchor(map: Map<string, THREE.Vector3>, id: string, x: number, y: number, z: number) {
  map.set(id, new THREE.Vector3(x, y, z))
}

export function buildRoomByType(
  M: Materials,
  roomId: RoomId,
  dims: { width: number; depth: number; height: number; terraceDepth: number },
): BuiltRoom {
  switch (roomId) {
    case 'garden-room':
      return buildGardenRoom(M, dims)
    case 'pool-villa':
      return buildPoolVilla(M, dims)
    case 'executive-suite':
      return buildExecutiveSuite(M, dims)
    case 'ocean-suite':
    default:
      return buildOceanSuite(M, dims)
  }
}

function buildOceanSuite(M: Materials, dims: { width: number; depth: number; height: number; terraceDepth: number }): BuiltRoom {
  const W = dims.width
  const D = dims.depth
  const H = dims.height
  const { interiorGroup, fadeWalls } = buildShell(M, W, D, H, { floorMat: M.floorWood })
  const hotspotAnchors = new Map<string, THREE.Vector3>()

  // 海景主卧
  const bed = buildBed(M, { width: 2.0, accent: M.fabricBlue })
  bed.position.set(-1.5, 0, 2.72)
  interiorGroup.add(bed)
  interiorGroup.add(buildRug(M, 4.6, 3.4, M.rugOcean).translateX(-1.5).translateZ(2.2))
  interiorGroup.add(buildNightstand(M, -2.98, 3.58), buildNightstand(M, -0.02, 3.58))

  // 观景会客区
  const sofa = buildSofa(M, 2.4, M.fabricCream, M.fabricBlue)
  sofa.position.set(-4.2, 0, -1.1)
  sofa.rotation.y = -Math.PI / 2
  const armchair = buildSofa(M, 1.05, M.fabricBlue, M.fabricCream)
  armchair.position.set(-1.45, 0, -1.85)
  armchair.rotation.y = 0.85
  const coffee = buildCoffeeTable(M, 1.25, 0.85)
  coffee.position.set(-2.85, 0, -1.1)
  coffee.rotation.y = Math.PI / 2
  const floorLamp = buildFloorLamp(M)
  floorLamp.position.set(-4.15, 0, 0.45)
  interiorGroup.add(sofa, armchair, coffee, floorLamp)

  // 临窗浴缸
  const tub = buildBathtub(M, false)
  tub.position.set(2.85, 0, -2.25)
  interiorGroup.add(tub)
  interiorGroup.add(buildRug(M, 2.3, 1.4, M.rugCream).translateX(2.85).translateZ(-2.25))

  // 电视柜（沿右墙外侧靠卫浴区）
  const tv = buildTVConsole(M, 2.1)
  tv.position.set(1.98, 0, 2.5)
  tv.rotation.y = Math.PI / 2
  interiorGroup.add(tv)

  // 卫浴分区：沿右侧墙排布（台盆 → 马桶 → 玻璃淋浴间），无遮挡高墙
  const vanity = buildVanity(M, 1.8)
  vanity.position.set(4.36, 0, 3.05)
  vanity.rotation.y = Math.PI / 2
  interiorGroup.add(vanity)
  const mirrorBoard = box(1.85, 2.45, 0.04, M.marble, 4.725, 1.23, 3.05)
  interiorGroup.add(mirrorBoard)
  registerFadeGroup(fadeWalls, mirrorBoard, 1, 0)

  interiorGroup.add(buildToilet(M).translateX(4.32).translateZ(1.45).rotateY(Math.PI / 2))
  interiorGroup.add(buildShower(M, 1.2, 1.3).translateX(4.08).translateZ(0.2))
  // 淋浴间贴右墙的石材背板（随右墙淡化）
  const showerBack = box(0.04, 2.4, 1.32, M.marbleDark, 4.71, 1.2, 0.2)
  interiorGroup.add(showerBack)
  registerFadeGroup(fadeWalls, showerBack, 1, 0)

  // 装饰挂画与绿植
  const art = buildArtFrame(M, 1.25, 1.55, 0)
  art.position.set(-4.71, 1.8, 1.55)
  art.rotation.y = -Math.PI / 2
  interiorGroup.add(art)
  interiorGroup.add(buildPlant(M, 1.15).translateX(4.1).translateZ(-3.35))
  interiorGroup.add(buildPlant(M, 0.95).translateX(-4.05).translateZ(3.45))
  interiorGroup.add(buildPendantCluster(M, 5).translateX(-2.85).translateY(H - 0.72).translateZ(-1.1))

  addAnchor(hotspotAnchors, 'window', 0.1, 1.85, -D / 2 + 0.1)
  addAnchor(hotspotAnchors, 'bathtub', 2.85, 1.1, -2.25)
  addAnchor(hotspotAnchors, 'bed', -1.5, 1.25, 2.15)
  addAnchor(hotspotAnchors, 'lounge', -3.5, 1.05, -1.1)
  addAnchor(hotspotAnchors, 'bath', 4.15, 1.55, 2.95)

  const environment = buildOceanEnvironment(M, W, dims.terraceDepth, D / 2)

  return {
    root: new THREE.Group(),
    interiorGroup,
    outdoorGroup: environment.group,
    fadeWalls,
    hotspotAnchors,
    presets: {
      overview: { position: [10.6, 9.8, 13.0], target: [0.0, 0.3, -1.3] },
      window: { position: [0.5, 1.62, 1.15], target: [-0.9, 1.15, -3.8] },
      detail: { position: [-3.2, 1.85, -2.6], target: [-1.0, 0.95, 2.4] },
      plan: { position: [0, 26, 0.05], target: [0, 0, -1.0] },
    },
    indoorWidth: W,
    indoorDepth: D,
    height: H,
    lampLights: makeLampLights(interiorGroup, [
      [-2.9, 1.6, 3.2, 14],
      [0.1, 1.6, 3.2, 14],
      [-3.2, 1.8, -1.2, 18],
      [4.0, 2.2, 2.6, 12],
    ]),
    environment,
    update: (elapsed) => environment.update(elapsed),
  }
}

function buildGardenRoom(M: Materials, dims: { width: number; depth: number; height: number; terraceDepth: number }): BuiltRoom {
  const W = dims.width
  const D = dims.depth
  const H = dims.height
  const { interiorGroup, fadeWalls } = buildShell(M, W, D, H, {
    floorMat: M.floorWood,
    wallMat: M.wallWarm,
  })
  const hotspotAnchors = new Map<string, THREE.Vector3>()

  const bed = buildBed(M, { width: 1.8, accent: M.fabricSage, style: 'platform' })
  bed.position.set(0.8, 0, 1.25)
  interiorGroup.add(bed)
  if (Array.isArray(bed.userData.headboardMeshes)) {
    bed.userData.headboardMeshes.forEach((m) => registerFadeGroup(fadeWalls, m as THREE.Object3D, 0, 1))
  }
  interiorGroup.add(buildRug(M, 3.8, 3.1, M.rugSand).translateX(0.8).translateZ(1.1))
  for (const nx of [-0.52, 2.12]) {
    interiorGroup.add(rbox(0.46, 0.38, 0.42, 0.03, M.woodHinoki, nx, 0.19, 2.45))
    interiorGroup.add(cyl(0.055, 0.075, 0.2, M.ceramicGreen, nx, 0.48, 2.45))
    interiorGroup.add(buildPaperPendant(M, 0.21).translateX(nx).translateY(H - 0.9).translateZ(2.45))
  }

  // 禅意茶席
  for (let ix = 0; ix < 2; ix++) {
    for (let iz = 0; iz < 2; iz++) {
      interiorGroup.add(box(1.38, 0.018, 1.18, M.tatami, -2.9 + ix * 1.4, 0.01, -1.8 + iz * 1.2))
    }
  }
  interiorGroup.add(rbox(1.28, 0.07, 0.72, 0.025, M.woodHinoki, -2.2, 0.31, -1.2))
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      interiorGroup.add(box(0.05, 0.27, 0.05, M.woodWalnut, -2.2 + sx * 0.5, 0.135, -1.2 + sz * 0.25))
    }
  }
  interiorGroup.add(buildTeaSet(M).translateX(-2.2).translateY(0.345).translateZ(-1.2))
  for (const [cx, cz, mat] of [
    [-2.68, -0.48, M.fabricSage],
    [-1.72, -0.48, M.fabricCream],
    [-2.68, -1.92, M.fabricCream],
    [-1.72, -1.92, M.fabricSage],
  ] as [number, number, THREE.Material][]) {
    interiorGroup.add(buildCushionGroup(M, mat).translateX(cx).translateZ(cz))
  }

  // 桧木深泡浴缸
  interiorGroup.add(buildBathtub(M, true).translateX(2.45).translateZ(-1.35))
  const tubScreen = buildLatticeScreen(M, 2.1, 2.2)
  tubScreen.position.set(3.45, 0, -1.35)
  tubScreen.rotation.y = Math.PI / 2
  interiorGroup.add(tubScreen)
  registerFadeGroup(fadeWalls, tubScreen, 1, 0)

  // 玄关衣柜与格栅隔断
  interiorGroup.add(rbox(0.62, 2.2, 1.85, 0.02, M.woodOak, -3.58, 1.1, 1.85))
  const entryScreen = buildLatticeScreen(M, 1.45, 2.4)
  entryScreen.position.set(-1.75, 0, 2.2)
  entryScreen.rotation.y = Math.PI / 2
  interiorGroup.add(entryScreen)
  registerFadeGroup(fadeWalls, entryScreen, -1, 0)

  const scroll = buildArtFrame(M, 0.78, 1.5, 2)
  scroll.position.set(-W / 2 + 0.04, 1.75, -0.3)
  scroll.rotation.y = -Math.PI / 2
  interiorGroup.add(scroll)
  interiorGroup.add(buildPlant(M, 0.85).translateX(-3.35).translateZ(-2.35))
  interiorGroup.add(buildPaperPendant(M, 0.32).translateX(-2.2).translateY(H - 0.78).translateZ(-1.2))
  interiorGroup.add(buildPendantCluster(M, 3).translateX(2.45).translateY(H - 0.82).translateZ(-1.35))

  addAnchor(hotspotAnchors, 'courtyard', -0.2, 1.65, -4.3)
  addAnchor(hotspotAnchors, 'tea', -2.2, 0.85, -1.2)
  addAnchor(hotspotAnchors, 'bath', 2.45, 1.05, -1.35)
  addAnchor(hotspotAnchors, 'bed', 0.8, 1.05, 1.25)
  addAnchor(hotspotAnchors, 'zen', -2.65, 1.6, 2.05)

  const environment = buildGardenEnvironment(M, W, D / 2)

  return {
    root: new THREE.Group(),
    interiorGroup,
    outdoorGroup: environment.group,
    fadeWalls,
    hotspotAnchors,
    presets: {
      overview: { position: [9.6, 8.6, 11.0], target: [0.0, 0.3, -1.4] },
      window: { position: [1.1, 1.62, 1.35], target: [-1.3, 0.72, -3.8] },
      detail: { position: [-3.2, 1.85, -1.6], target: [0.8, 0.9, 1.5] },
      plan: { position: [0, 24.5, 0.05], target: [0, 0, -0.8] },
    },
    indoorWidth: W,
    indoorDepth: D,
    height: H,
    lampLights: makeLampLights(interiorGroup, [
      [-0.5, 1.75, 2.45, 10],
      [2.1, 1.75, 2.45, 10],
      [-2.2, 1.75, -1.2, 14],
      [2.45, 1.7, -1.35, 10],
    ]),
    environment,
    update: (elapsed) => environment.update(elapsed),
  }
}

function buildPoolVilla(M: Materials, dims: { width: number; depth: number; height: number; terraceDepth: number }): BuiltRoom {
  const W = dims.width
  const D = dims.depth
  const H = dims.height
  const { interiorGroup, fadeWalls } = buildShell(M, W, D, H, {
    floorMat: M.stoneFloor,
    slidingGap: { centerX: -0.1, width: 2.6 },
  })
  const hotspotAnchors = new Map<string, THREE.Vector3>()

  // 壁炉挑高客厅（左侧墙）
  const fireplaceWall = box(0.14, 2.7, 3.4, M.marbleDark, -W / 2 + 0.07, 1.35, -1.6)
  interiorGroup.add(fireplaceWall)
  registerFadeGroup(fadeWalls, fireplaceWall, -1, 0)
  interiorGroup.add(box(0.06, 0.42, 2.2, M.blackMetal, -W / 2 + 0.15, 0.72, -1.6))
  const fireMat = M.fireGlow.clone()
  interiorGroup.add(box(0.04, 0.2, 2.0, fireMat, -W / 2 + 0.19, 0.7, -1.6))

  interiorGroup.add(buildRug(M, 3.9, 3.8, M.rugCream).translateX(-3.85).translateZ(-1.6))
  const sofa = buildSofa(M, 3.0, M.fabricCream, M.fabricTerracotta)
  sofa.position.set(-2.35, 0, -1.6)
  sofa.rotation.y = Math.PI / 2
  const chairA = buildSofa(M, 1.05, M.fabricBlue, M.fabricCream)
  chairA.position.set(-4.4, 0, -3.5)
  chairA.rotation.y = Math.PI
  const chairB = buildSofa(M, 1.05, M.fabricBlue, M.fabricCream)
  chairB.position.set(-4.4, 0, 0.3)
  const coffee = buildCoffeeTable(M, 1.3, 0.85)
  coffee.position.set(-4.1, 0, -1.6)
  coffee.rotation.y = Math.PI / 2
  interiorGroup.add(sofa, chairA, chairB, coffee)
  interiorGroup.add(buildFloorLamp(M).translateX(-2.0).translateZ(0.35))

  // 星光主卧（床头背景墙可随背面相机淡化）
  const bed = buildBed(M, { width: 2.0, accent: M.fabricBlue })
  bed.position.set(1.0, 0, 2.55)
  interiorGroup.add(bed)
  const villaHeadWall = box(4.6, 2.85, 0.12, M.woodWalnut, 1.0, 1.425, 3.85)
  interiorGroup.add(villaHeadWall)
  registerFadeGroup(fadeWalls, villaHeadWall, 0, 1)
  interiorGroup.add(buildRug(M, 4.6, 4.1, M.rugSand).translateX(1.0).translateZ(2.0))
  interiorGroup.add(buildNightstand(M, -0.48, 3.5), buildNightstand(M, 2.48, 3.5))
  interiorGroup.add(buildChandelierRing(M, 0.95, 30).translateX(1.0).translateY(H - 0.88).translateZ(1.85))

  // 池畔早餐吧台
  interiorGroup.add(rbox(2.6, 1.04, 0.64, 0.03, M.marble, 4.4, 0.52, -3.4))
  for (const bx of [3.55, 4.4, 5.25]) {
    interiorGroup.add(cyl(0.21, 0.21, 0.06, M.leatherCognac, bx, 0.72, -2.8, 24))
    interiorGroup.add(cyl(0.025, 0.025, 0.68, M.brass, bx, 0.35, -2.8, 12))
    interiorGroup.add(cyl(0.16, 0.16, 0.02, M.brass, bx, 0.01, -2.8, 16))
  }
  interiorGroup.add(buildPendantCluster(M, 3).translateX(4.4).translateY(H - 0.88).translateZ(-3.4))
  interiorGroup.add(buildWineCabinet(M).translateX(5.85).translateZ(-3.4).rotateY(Math.PI / 2))

  // 卫浴区（沿右墙与后墙玻璃围合，去掉遮挡视线的大理石高墙）
  interiorGroup.add(buildVanity(M, 2.0).translateX(5.1).translateZ(4.52))
  interiorGroup.add(buildShower(M, 1.2, 1.3).translateX(5.55).translateZ(2.05))
  interiorGroup.add(buildToilet(M).translateX(4.4).translateZ(2.15))

  // 露台户外餐区
  const outdoorDining = buildOutdoorDining(M)
  outdoorDining.position.set(4.95, 0, -7.7)
  outdoorDining.rotation.y = Math.PI / 2
  const env = buildPoolVillaEnvironment(M, W, dims.terraceDepth)
  env.group.add(outdoorDining)

  interiorGroup.add(buildPlant(M, 1.35).translateX(-5.55).translateZ(4.2))
  interiorGroup.add(buildPlant(M, 1.25).translateX(-5.55).translateZ(-4.2))
  interiorGroup.add(buildPlant(M, 1.15).translateX(5.55).translateZ(0.55))

  addAnchor(hotspotAnchors, 'pool', 0.8, 0.35, -7.9)
  addAnchor(hotspotAnchors, 'terrace', 4.95, 1.3, -7.7)
  addAnchor(hotspotAnchors, 'living', -3.85, 1.2, -1.6)
  addAnchor(hotspotAnchors, 'bed', 1.0, 1.2, 2.1)
  addAnchor(hotspotAnchors, 'bar', 4.4, 1.35, -3.4)

  return {
    root: new THREE.Group(),
    interiorGroup,
    outdoorGroup: env.group,
    fadeWalls,
    hotspotAnchors,
    presets: {
      overview: { position: [13.8, 12.2, 15.4], target: [0.2, 0.2, -2.8] },
      window: { position: [-3.4, 1.75, 3.6], target: [1.4, 1.0, -7.5] },
      detail: { position: [-1.8, 2.4, -10.8], target: [0.4, 1.2, 1.0] },
      plan: { position: [0, 35.5, -2.6], target: [0, 0, -2.7] },
    },
    indoorWidth: W,
    indoorDepth: D,
    height: H,
    lampLights: makeLampLights(interiorGroup, [
      [1.0, 2.4, 1.85, 18],
      [-3.8, 2.2, -1.6, 20],
      [4.4, 2.2, -3.4, 14],
      [5.1, 2.2, 4.2, 10],
    ]),
    environment: env,
    update: (elapsed) => {
      env.update(elapsed)
      fireMat.emissiveIntensity = 1.8 + Math.sin(elapsed * 9.0) * 0.35 + Math.sin(elapsed * 23.0) * 0.2
    },
  }
}

function buildExecutiveSuite(M: Materials, dims: { width: number; depth: number; height: number; terraceDepth: number }): BuiltRoom {
  const W = dims.width
  const D = dims.depth
  const H = dims.height
  const { interiorGroup, fadeWalls } = buildShell(M, W, D, H, {
    floorMat: M.floorWalnut,
  })
  const hotspotAnchors = new Map<string, THREE.Vector3>()

  // 行政主卧 + 可透视展示的“隐藏卫浴”背景墙
  const bed = buildBed(M, { width: 2.0, accent: M.fabricNavy, style: 'executive' })
  bed.position.set(2.55, 0, 1.55)
  interiorGroup.add(bed)
  const execHeadWall = box(4.4, 2.6, 0.12, M.woodWalnut, 2.55, 1.3, 2.9)
  interiorGroup.add(execHeadWall)
  registerFadeGroup(fadeWalls, execHeadWall, 0, 1)
  interiorGroup.add(buildRug(M, 4.4, 3.6, M.rugSand).translateX(2.55).translateZ(1.45))
  interiorGroup.add(buildNightstand(M, 1.05, 2.5), buildNightstand(M, 4.05, 2.5))
  interiorGroup.add(buildPendantCluster(M, 5).translateX(2.55).translateY(H - 0.8).translateZ(1.45))

  // 隐藏卫浴区（软包背景墙之后）
  interiorGroup.add(buildVanity(M, 2.2).translateX(2.5).translateZ(4.2))
  interiorGroup.add(buildShower(M, 1.05, 1.1).translateX(4.12).translateZ(3.85))
  interiorGroup.add(buildToilet(M).translateX(0.9).translateZ(3.95))
  for (const bx of [0.35, 4.72]) {
    const glassSide = box(0.016, 2.3, 1.65, M.glassFrosted, bx, 1.15, 3.78)
    glassSide.castShadow = false
    glassSide.userData.isGlass = true
    interiorGroup.add(glassSide)
  }

  // 独立书房
  interiorGroup.add(buildOfficeDesk(M).translateX(-2.85).translateZ(2.5))
  interiorGroup.add(buildBookshelf(M, 3.0, 2.3).translateX(-4.55).translateZ(2.5).rotateY(-Math.PI / 2))

  // 四人商务会谈桌
  interiorGroup.add(
    buildDiningSet(M, { w: 1.8, d: 0.95, chairs: 4, topMat: M.marbleDark, chairMat: M.leatherDark }).translateX(-0.75).translateZ(-1.0),
  )

  // 临窗会客沙发区
  const sofa = buildSofa(M, 1.9, M.fabricTaupe, M.fabricBlue)
  sofa.position.set(-4.15, 0, -2.7)
  sofa.rotation.y = -Math.PI / 2
  const a1 = buildSofa(M, 1.0, M.fabricCream, M.fabricBlue)
  a1.position.set(-2.45, 0, -3.5)
  a1.rotation.y = Math.PI / 2
  const a2 = buildSofa(M, 1.0, M.fabricCream, M.fabricBlue)
  a2.position.set(-2.45, 0, -1.9)
  a2.rotation.y = Math.PI / 2
  const ct = buildCoffeeTable(M, 0.95, 0.65)
  ct.position.set(-3.3, 0, -2.7)
  ct.rotation.y = Math.PI / 2
  interiorGroup.add(sofa, a1, a2, ct)
  interiorGroup.add(buildFloorLamp(M).translateX(-4.2).translateZ(-1.45))

  // 行政酒廊酒柜与观景躺椅
  interiorGroup.add(buildWineCabinet(M).translateX(4.68).translateZ(-0.4).rotateY(Math.PI / 2))
  const chaise = buildSofa(M, 1.5, M.fabricNavy, M.fabricCream)
  chaise.position.set(3.75, 0, -3.25)
  chaise.rotation.y = 0.45
  interiorGroup.add(chaise)

  interiorGroup.add(buildPlant(M, 1.1).translateX(4.4).translateZ(0.85))
  interiorGroup.add(buildPlant(M, 1.0).translateX(-4.35).translateZ(-4.1))

  addAnchor(hotspotAnchors, 'view', 0.2, 1.95, -D / 2 + 0.12)
  addAnchor(hotspotAnchors, 'office', -2.85, 1.25, 2.5)
  addAnchor(hotspotAnchors, 'meeting', -0.75, 1.1, -1.0)
  addAnchor(hotspotAnchors, 'bar', 4.45, 1.5, -0.4)
  addAnchor(hotspotAnchors, 'bed', 2.55, 1.2, 1.45)

  const environment = buildCityEnvironment(M)

  return {
    root: new THREE.Group(),
    interiorGroup,
    outdoorGroup: environment.group,
    fadeWalls,
    hotspotAnchors,
    presets: {
      overview: { position: [11.4, 10.4, 13.0], target: [0.0, 0.4, -0.2] },
      window: { position: [-3.9, 1.72, 3.9], target: [0.8, 1.2, -4.8] },
      detail: { position: [-3.6, 1.9, -3.8], target: [2.2, 1.0, 1.8] },
      plan: { position: [0, 28.5, 0.05], target: [0, 0, 0] },
    },
    indoorWidth: W,
    indoorDepth: D,
    height: H,
    lampLights: makeLampLights(interiorGroup, [
      [1.05, 1.6, 2.5, 12],
      [4.05, 1.6, 2.5, 12],
      [-2.85, 1.5, 2.4, 14],
      [-3.3, 1.8, -2.7, 14],
      [4.5, 1.9, -0.4, 10],
    ]),
    environment,
    update: (elapsed) => environment.update(elapsed),
  }
}
