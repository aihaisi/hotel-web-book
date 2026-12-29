import * as THREE from 'three'
import { addAll, box, cyl, makeGroup, sphere, tagOriginalMaterial, type Materials } from './materials'
import {
  buildParasol,
  buildPlant,
  buildStoneLantern,
  buildSunLounger,
} from './furniture'

export interface EnvironmentRig {
  group: THREE.Group
  skyGroup: THREE.Group
  waterUniforms: {
    uTime: { value: number }
    uDeepColor: { value: THREE.Color }
    uShallowColor: { value: THREE.Color }
    uSkyColor: { value: THREE.Color }
    uSunColor: { value: THREE.Color }
    uSunDirection: { value: THREE.Vector3 }
    uOpacity: { value: number }
  } | null
  skyUniforms: {
    uTopColor: { value: THREE.Color }
    uMidColor: { value: THREE.Color }
    uBottomColor: { value: THREE.Color }
  }
  starMaterial: THREE.PointsMaterial | null
  nightGlowMaterials: THREE.MeshStandardMaterial[]
  update: (elapsed: number) => void
}

const waterVertexShader = /* glsl */ `
uniform float uTime;
uniform float uWaveScale;
varying vec3 vWorldPos;

float waveHeight(vec2 p, float t) {
  float h = 0.0;
  h += sin(p.x * 0.32 + t * 1.15) * 0.55;
  h += sin(p.y * 0.41 - t * 0.95 + p.x * 0.12) * 0.45;
  h += sin((p.x + p.y) * 0.85 + t * 1.8) * 0.22;
  h += sin((p.x * 0.7 - p.y * 1.3) * 1.6 - t * 2.2) * 0.12;
  return h * uWaveScale;
}

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  world.y += waveHeight(world.xz, uTime);
  vWorldPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const waterFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uWaveScale;
uniform vec3 uDeepColor;
uniform vec3 uShallowColor;
uniform vec3 uSkyColor;
uniform vec3 uSunColor;
uniform vec3 uSunDirection;
uniform float uOpacity;
varying vec3 vWorldPos;

float waveHeight(vec2 p, float t) {
  float h = 0.0;
  h += sin(p.x * 0.32 + t * 1.15) * 0.55;
  h += sin(p.y * 0.41 - t * 0.95 + p.x * 0.12) * 0.45;
  h += sin((p.x + p.y) * 0.85 + t * 1.8) * 0.22;
  h += sin((p.x * 0.7 - p.y * 1.3) * 1.6 - t * 2.2) * 0.12;
  return h * uWaveScale;
}

void main() {
  vec2 p = vWorldPos.xz;
  float eps = 0.25;
  float hC = waveHeight(p, uTime);
  float hX = waveHeight(p + vec2(eps, 0.0), uTime);
  float hZ = waveHeight(p + vec2(0.0, eps), uTime);
  vec3 N = normalize(vec3(-(hX - hC) / eps, 1.0, -(hZ - hC) / eps));

  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = max(dot(N, V), 0.0);
  float fresnel = pow(1.0 - ndv, 3.2);

  vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(0.45 + hC / (uWaveScale * 2.5) * 0.5, 0.0, 1.0));
  vec3 col = mix(waterCol, uSkyColor, clamp(fresnel * 0.85 + 0.08, 0.0, 0.9));

  vec3 R = reflect(-normalize(uSunDirection), N);
  float spec = pow(max(dot(R, V), 0.0), 140.0) * 1.8 + pow(max(dot(R, V), 0.0), 18.0) * 0.16;
  col += uSunColor * spec;

  // 细碎波光
  float sparkle = pow(max(0.0, sin(p.x * 7.0 + uTime * 2.0) * cos(p.y * 6.3 - uTime * 1.7)), 14.0);
  col += uSunColor * sparkle * 0.16;

  gl_FragColor = vec4(col, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createWaterMaterial(waveScale: number, opacity = 0.96): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWaveScale: { value: waveScale },
      uDeepColor: { value: new THREE.Color('#0f5f7a') },
      uShallowColor: { value: new THREE.Color('#35b3c2') },
      uSkyColor: { value: new THREE.Color('#bfe4f2') },
      uSunColor: { value: new THREE.Color('#ffe3b0') },
      uSunDirection: { value: new THREE.Vector3(0.3, 0.7, -0.6).normalize() },
      uOpacity: { value: opacity },
    },
    vertexShader: waterVertexShader,
    fragmentShader: waterFragmentShader,
    transparent: opacity < 1,
  })
}

export function createSkyRig(): {
  group: THREE.Group
  skyUniforms: EnvironmentRig['skyUniforms']
  starMaterial: THREE.PointsMaterial
} {
  const group = new THREE.Group()
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#4a90c2') },
    uMidColor: { value: new THREE.Color('#bfe0ef') },
    uBottomColor: { value: new THREE.Color('#f4e5cc') },
  }
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -0.15, 1.0);
        vec3 col = mix(uBottomColor, uMidColor, smoothstep(-0.08, 0.18, h));
        col = mix(col, uTopColor, smoothstep(0.18, 0.75, h));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  })
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(240, 40, 24), skyMat)
  skyMesh.position.y = -20
  skyMesh.renderOrder = -10
  group.add(skyMesh)

  // 星夜星空点云
  const positions = new Float32Array(900 * 3)
  let seed = 991
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let i = 0; i < 900; i++) {
    const theta = rand() * Math.PI * 2
    const phi = rand() * Math.PI * 0.46
    const r = 215
    positions[i * 3] = Math.cos(theta) * Math.sin(phi) * r
    positions[i * 3 + 1] = Math.cos(phi) * r - 10
    positions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r
  }
  const starGeo = new THREE.BufferGeometry()
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const starMaterial = new THREE.PointsMaterial({
    color: '#ffffff',
    size: 0.75,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const stars = new THREE.Points(starGeo, starMaterial)
  group.add(stars)

  return { group, skyUniforms, starMaterial }
}

function buildPalmTree(M: Materials, height = 5.5): THREE.Group {
  const g = makeGroup()
  // 弯曲树干（分段圆柱）
  const segs = 7
  for (let i = 0; i < segs; i++) {
    const t = i / segs
    const seg = cyl(0.11 * (1 - t * 0.4), 0.12 * (1 - t * 0.4), height / segs + 0.06, M.woodOak, Math.sin(t * 1.4) * 0.45, (i + 0.5) * (height / segs), 0, 10)
    seg.rotation.z = -0.08
    g.add(seg)
  }
  const crownX = Math.sin(0.98) * 0.45
  const crownY = height
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2
    const frondGeo = new THREE.PlaneGeometry(0.65, 2.8, 1, 10)
    const pos = frondGeo.attributes.position
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v)
      const t = (y + 1.4) / 2.8
      pos.setZ(v, -Math.pow(t, 2) * 1.1)
      pos.setX(v, pos.getX(v) * Math.sin(t * Math.PI))
    }
    frondGeo.computeVertexNormals()
    const frondMat = M.leaf2.clone()
    frondMat.side = THREE.DoubleSide
    const frond = new THREE.Mesh(frondGeo, frondMat)
    frond.position.set(crownX + Math.cos(angle) * 0.2, crownY, Math.sin(angle) * 0.2)
    frond.rotation.order = 'YXZ'
    frond.rotation.y = -angle + Math.PI / 2
    frond.rotation.x = -Math.PI / 2 + 0.38
    frond.castShadow = true
    tagOriginalMaterial(frond)
    g.add(frond)
  }
  return g
}

function createWaterSurface(waveScale: number, opacity = 0.96) {
  const mat = createWaterMaterial(waveScale, opacity)
  return {
    material: mat,
    uniforms: mat.uniforms as unknown as EnvironmentRig['waterUniforms'] & { uWaveScale: { value: number } },
  }
}

export function buildOceanEnvironment(
  M: Materials,
  width: number,
  terraceDepth: number,
  halfD = 4.0,
): EnvironmentRig {
  const sky = createSkyRig()
  const group = new THREE.Group()
  const water = createWaterSurface(0.16, 1.0)
  const nightGlow: THREE.MeshStandardMaterial[] = []

  // 酒店临海露台木地板
  group.add(box(width + 0.5, 0.18, terraceDepth, M.deckWood, 0, -0.09, -halfD - terraceDepth / 2))

  // 沙滩带（连接露台与大海）
  const sandMat = new THREE.MeshStandardMaterial({ color: '#e7d8b7', roughness: 0.95 })
  const beachZ = -halfD - terraceDepth
  group.add(box(180, 0.2, 9.5, sandMat, 0, -0.46, beachZ - 4.6))
  const waterFrontZ = beachZ - 8.8
  const oceanGeo = new THREE.PlaneGeometry(380, 240, 110, 70)
  oceanGeo.rotateX(-Math.PI / 2)
  const ocean = new THREE.Mesh(oceanGeo, water.material)
  ocean.position.set(0, -0.62, waterFrontZ - 120)
  group.add(ocean)

  // 海平线上的海岛与帆船
  const islandMat = new THREE.MeshStandardMaterial({ color: '#5d7f7d', roughness: 1 })
  const islandPositions: [number, number, number, number][] = [
    [-58, -105, 26, 4.2],
    [-18, -118, 18, 3.0],
    [42, -108, 32, 5.2],
    [78, -122, 22, 3.4],
  ]
  for (const [x, z, r, h] of islandPositions) {
    const island = sphere(r, islandMat, x, -0.9, waterFrontZ + z, h / r)
    island.scale.x = r * 1.8
    group.add(island)
  }

  const sailboat = makeGroup(-14, -0.42, waterFrontZ - 28)
  addAll(sailboat, [
    box(2.2, 0.36, 0.7, M.ceramicWhite, 0, 0.18, 0),
    cyl(0.03, 0.03, 3.4, M.trim, 0, 1.9, 0, 8),
  ])
  const sailShape = new THREE.Shape()
  sailShape.moveTo(0, 0)
  sailShape.lineTo(0, 3.1)
  sailShape.lineTo(1.35, 0)
  sailShape.closePath()
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(sailShape),
    new THREE.MeshStandardMaterial({ color: '#fffaf0', side: THREE.DoubleSide, roughness: 0.85 }),
  )
  sail.position.set(0.04, 0.42, 0)
  sailboat.add(sail)
  group.add(sailboat)

  // 露台玻璃栏杆 + 躺椅 + 遮阳伞
  const railZ = beachZ + 0.12
  for (let x = -width / 2; x <= width / 2 - 0.4; x += 1.5) {
    const pane = box(Math.min(1.42, width / 2 - x), 1.0, 0.016, M.glass, x + 0.72, 0.52, railZ)
    pane.castShadow = false
    pane.userData.isGlass = true
    group.add(pane)
  }
  group.add(box(width + 0.1, 0.045, 0.06, M.blackMetal, 0, 1.05, railZ))
  for (const side of [-1, 1]) {
    const sidePane = box(0.016, 1.0, terraceDepth, M.glass, (side * width) / 2, 0.52, -halfD - terraceDepth / 2)
    sidePane.castShadow = false
    sidePane.userData.isGlass = true
    group.add(sidePane)
  }

  const lounger1 = buildSunLounger(M)
  lounger1.position.set(-width * 0.3, 0, -halfD - terraceDepth * 0.55)
  const lounger2 = buildSunLounger(M)
  lounger2.position.set(-width * 0.12, 0, -halfD - terraceDepth * 0.55)
  const parasol = buildParasol(M)
  parasol.position.set(-width * 0.21, 0, -halfD - terraceDepth * 0.8)
  const sideTable = cyl(0.28, 0.24, 0.42, M.travertine, -width * 0.21, 0.21, -halfD - terraceDepth * 0.5)
  group.add(lounger1, lounger2, parasol, sideTable)

  // 沙滩椰林
  for (let i = 0; i < 9; i++) {
    const palm = buildPalmTree(M, 4.8 + (i % 3) * 0.9)
    palm.position.set(-32 + i * 8.5, -0.4, beachZ - 2.6 - (i % 2) * 2)
    palm.rotation.y = i * 1.1
    group.add(palm)
  }

  group.add(buildPlant(M, 1.2).translateX(width / 2 - 0.7).translateZ(-halfD - 0.7))

  return {
    group,
    skyGroup: sky.group,
    waterUniforms: water.uniforms,
    skyUniforms: sky.skyUniforms,
    starMaterial: sky.starMaterial,
    nightGlowMaterials: nightGlow,
    update: (elapsed) => {
      water.uniforms.uTime.value = elapsed
      sailboat.position.x = -14 + Math.sin(elapsed * 0.06) * 6
      sailboat.position.y = -0.42 + Math.sin(elapsed * 1.4) * 0.06
      sailboat.rotation.z = Math.sin(elapsed * 1.1) * 0.04
    },
  }
}

export function buildPoolVillaEnvironment(
  M: Materials,
  width: number,
  terraceDepth: number,
): EnvironmentRig & { poolLightMat: THREE.MeshStandardMaterial } {
  const sky = createSkyRig()
  const group = new THREE.Group()
  const seaWater = createWaterSurface(0.16, 1.0)
  const poolWater = createWaterSurface(0.025, 0.9)

  const halfD = 5.0
  const deckZStart = -halfD
  const deckCenterZ = deckZStart - terraceDepth / 2
  const deckDepth = terraceDepth

  // 无边泳池几何参数（与 roomLayouts 保持一致：中心 x=0.8, z=-7.9, 6.6×3.4）
  const poolW = 6.6
  const poolD = 3.4
  const poolX = 0.8
  const poolZ = -7.9

  // 露台柚木甲板：用四块围合泳池洞口，形成真实下沉池体
  const localLeft = -width / 2 - 0.2
  const localRight = width / 2 + 0.2
  const localBack = deckZStart
  const localFront = deckZStart - deckDepth
  const pxMin = poolX - poolW / 2
  const pxMax = poolX + poolW / 2
  const pzMin = poolZ - poolD / 2 // -9.6
  const pzMax = poolZ + poolD / 2 // -6.2

  const addDeckStrip = (x1: number, x2: number, z1: number, z2: number) => {
    if (x2 - x1 <= 0.01 || z2 - z1 <= 0.01) return
    group.add(box(x2 - x1, 0.2, z2 - z1, M.deckWood, (x1 + x2) / 2, -0.1, (z1 + z2) / 2))
  }
  addDeckStrip(localLeft, localRight, pzMax, localBack)
  addDeckStrip(localLeft, localRight, localFront, pzMin)
  addDeckStrip(localLeft, pxMin, pzMin, pzMax)
  addDeckStrip(pxMax, localRight, pzMin, pzMax)

  // 池底与池壁瓷砖 + 池沿石材压顶
  group.add(box(poolW, 0.08, poolD, M.poolTile, poolX, -1.25, poolZ))
  group.add(box(0.08, 1.2, poolD, M.poolTile, pxMin + 0.04, -0.62, poolZ))
  group.add(box(0.08, 1.2, poolD, M.poolTile, pxMax - 0.04, -0.62, poolZ))
  group.add(box(poolW, 1.2, 0.08, M.poolTile, poolX, -0.62, pzMax - 0.04))
  // 无边溢流水面略高于压顶一点点？保持水面略低于池沿形成精致水线
  const poolSurface = new THREE.Mesh(new THREE.PlaneGeometry(poolW - 0.1, poolD - 0.1, 60, 30), poolWater.material)
  poolSurface.rotation.x = -Math.PI / 2
  poolSurface.position.set(poolX, -0.08, poolZ)
  group.add(poolSurface)

  const poolLightMat = new THREE.MeshStandardMaterial({
    color: '#c4f8ff',
    emissive: '#38d8ff',
    emissiveIntensity: 0.3,
  })
  for (let i = 0; i < 4; i++) {
    const lightBox = sphere(0.11, poolLightMat, pxMin + 1 + i * 1.5, -0.55, pzMax - 0.06, 0.6)
    group.add(lightBox)
  }

  // 泳池扶手梯
  const ladder = makeGroup(pxMax - 0.7, 0, pzMax + 0.05)
  for (const sx of [-0.22, 0.22]) {
    ladder.add(cyl(0.018, 0.018, 1.1, M.chrome, sx, -0.35, 0, 10))
  }
  group.add(ladder)

  // 躺椅、遮阳伞、户外餐区绿植
  for (const z of [-6.9, -8.8]) {
    const l = buildSunLounger(M)
    l.position.set(-4.3, 0, z)
    l.rotation.y = -Math.PI / 2 // 头部远离泳池，面向水面躺卧
    group.add(l)
  }
  const umbrella = buildParasol(M)
  umbrella.position.set(-5.35, 0, -7.85)
  group.add(umbrella)

  for (const x of [-5.6, 5.7]) {
    group.add(buildPlant(M, 1.35).translateX(x).translateZ(-5.7))
  }
  // 两侧有机灌木丛与椰树绿化（替代生硬长方体绿篱）
  const hedgeMat = new THREE.MeshStandardMaterial({ color: '#4e7452', roughness: 0.95 })
  for (const sideX of [localLeft - 0.9, localRight + 0.9]) {
    for (let i = 0; i < 9; i++) {
      const z = deckCenterZ - terraceDepth * 0.45 + i * (terraceDepth * 0.11)
      const bush = sphere(0.62 + (i % 3) * 0.14, hedgeMat, sideX + Math.sin(i * 1.7) * 0.2, 0.32, z, 0.78)
      bush.scale.x = 1.25
      group.add(bush)
    }
    const sidePalm = buildPalmTree(M, 5.6)
    sidePalm.position.set(sideX, 0, deckCenterZ + 0.5)
    group.add(sidePalm)
  }

  const sandMat = new THREE.MeshStandardMaterial({ color: '#e7d8b7', roughness: 0.95 })
  const beachStartZ = localFront - 2.5
  group.add(box(190, 0.2, 5.0, sandMat, 0, -0.65, beachStartZ - 2.5))
  const waterFrontZ = beachStartZ - 5.0
  const oceanGeo = new THREE.PlaneGeometry(380, 240, 100, 60)
  oceanGeo.rotateX(-Math.PI / 2)
  const ocean = new THREE.Mesh(oceanGeo, seaWater.material)
  ocean.position.set(0, -0.78, waterFrontZ - 120)
  group.add(ocean)
  for (let i = 0; i < 7; i++) {
    const palm = buildPalmTree(M, 5.2 + (i % 3) * 0.7)
    palm.position.set(-36 + i * 12, -0.7, beachStartZ - 1.4)
    palm.rotation.y = i * 0.9
    group.add(palm)
  }

  return {
    group,
    skyGroup: sky.group,
    waterUniforms: seaWater.uniforms,
    skyUniforms: sky.skyUniforms,
    starMaterial: sky.starMaterial,
    nightGlowMaterials: [poolLightMat],
    poolLightMat,
    update: (elapsed) => {
      seaWater.uniforms.uTime.value = elapsed
      poolWater.uniforms.uTime.value = elapsed * 0.65
    },
  }
}

export function buildGardenEnvironment(M: Materials, width: number, halfD = 3.0): EnvironmentRig {
  const sky = createSkyRig()
  const group = new THREE.Group()
  const frontZ = -halfD
  const gardenDepth = 14

  // 枯山水耙纹砾石庭院
  group.add(box(width + 16, 0.16, gardenDepth, M.gravel, 0, -0.1, frontZ - gardenDepth / 2 + 0.4))
  // 走廊外缘木平台
  group.add(box(width, 0.12, 1.2, M.deckWood, 0, -0.06, frontZ - 0.6))

  // 汀步石
  for (let i = 0; i < 6; i++) {
    const stone = cyl(0.34 - (i % 2) * 0.04, 0.38, 0.08, M.rock, -0.3 + Math.sin(i * 1.2) * 0.45, 0.02, frontZ - 1.4 - i * 0.82, 16)
    stone.scale.z = 0.82
    group.add(stone)
  }

  // 景石与苔藓
  const mossMat = new THREE.MeshStandardMaterial({ color: '#58724b', roughness: 1 })
  const rockSpots: [number, number, number][] = [
    [-2.8, -5.2, 0.65],
    [-2.1, -5.6, 0.4],
    [2.4, -6.8, 0.75],
    [3.1, -6.2, 0.42],
    [-3.6, -9.5, 0.85],
    [0.9, -10.2, 0.6],
  ]
  for (const [x, z, s] of rockSpots) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M.rock)
    rock.position.set(x, s * 0.38, z)
    rock.scale.set(1.2, 0.72, 1)
    rock.rotation.y = x * 2
    rock.castShadow = true
    rock.receiveShadow = true
    tagOriginalMaterial(rock)
    group.add(rock)
    const moss = sphere(s * 1.3, mossMat, x + 0.2, 0.02, z + 0.2, 0.14)
    group.add(moss)
  }

  const lantern1 = buildStoneLantern(M)
  lantern1.position.set(-1.9, 0, -6.2)
  const lantern2 = buildStoneLantern(M)
  lantern2.position.set(2.9, 0, -9.2)
  group.add(lantern1, lantern2)

  // 竹篱笆（后景与两侧）
  const addFence = (fx: number, fz: number, length: number, ry: number) => {
    const fence = makeGroup(fx, 0, fz, ry)
    for (let x = -length / 2; x <= length / 2; x += 0.12) {
      fence.add(cyl(0.035, 0.035, 1.55, M.bamboo, x, 0.77, 0, 8))
    }
    for (const y of [0.4, 1.2]) {
      const rail = cyl(0.04, 0.04, length, M.woodOak, 0, y, -0.05, 8)
      rail.rotation.z = Math.PI / 2
      fence.add(rail)
    }
    group.add(fence)
  }
  addFence(0, frontZ - 12.2, width + 14, 0)
  addFence(-width / 2 - 3.2, frontZ - 6.5, 11.5, Math.PI / 2)
  addFence(width / 2 + 3.2, frontZ - 6.5, 11.5, Math.PI / 2)

  // 青竹（分组随风轻摆）
  const bambooGroups: { group: THREE.Group; phase: number }[] = []
  let seed = 777
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const clusters: [number, number, number][] = [
    [-3.4, -4.5, 7],
    [3.3, -4.8, 7],
    [-1.8, -11.0, 8],
    [1.8, -11.4, 8],
    [-5.2, -8.0, 6],
    [5.2, -8.5, 6],
  ]
  for (const [cx, cz, count] of clusters) {
    const cluster = makeGroup(cx, 0, cz)
    for (let i = 0; i < count; i++) {
      const ox = (rand() - 0.5) * 1.6
      const oz = (rand() - 0.5) * 1.6
      const h = 4.2 + rand() * 2.8
      const culm = makeGroup(ox, 0, oz)
      culm.rotation.z = (rand() - 0.5) * 0.1
      culm.add(cyl(0.045, 0.055, h, M.bamboo, 0, h / 2, 0, 10))
      for (let y = 0.5; y < h; y += 0.55) {
        culm.add(cyl(0.052, 0.052, 0.018, M.woodOak, 0, y, 0, 10))
      }
      // 竹叶簇
      for (let l = 0; l < 7; l++) {
        const a = rand() * Math.PI * 2
        const ly = h * (0.55 + rand() * 0.42)
        const leaf = sphere(0.22, l % 2 ? M.leaf1 : M.leaf2, Math.cos(a) * 0.25, ly, Math.sin(a) * 0.25)
        leaf.scale.set(1.5, 0.18, 0.5)
        leaf.rotation.y = -a
        leaf.rotation.z = (rand() - 0.5) * 0.6
        culm.add(leaf)
      }
      cluster.add(culm)
    }
    group.add(cluster)
    bambooGroups.push({ group: cluster, phase: rand() * Math.PI * 2 })
  }

  // 红枫点缀
  const maple = makeGroup(3.9, 0, -8.6)
  const trunk = cyl(0.07, 0.12, 2.4, M.woodWalnut, 0, 1.2, 0, 10)
  trunk.rotation.z = 0.15
  maple.add(trunk)
  const mapleLeafMat = new THREE.MeshStandardMaterial({ color: '#b54f38', roughness: 0.85 })
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2
    const c = sphere(0.58, mapleLeafMat, Math.cos(a) * 0.72, 2.3 + (i % 3) * 0.28, Math.sin(a) * 0.72, 0.55)
    maple.add(c)
  }
  group.add(maple)

  return {
    group,
    skyGroup: sky.group,
    waterUniforms: null,
    skyUniforms: sky.skyUniforms,
    starMaterial: sky.starMaterial,
    nightGlowMaterials: [],
    update: (elapsed) => {
      bambooGroups.forEach(({ group: g, phase }) => {
        g.rotation.z = Math.sin(elapsed * 0.9 + phase) * 0.018
        g.rotation.x = Math.cos(elapsed * 0.7 + phase) * 0.012
      })
    },
  }
}

function makeBuildingFacadeTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = variant === 0 ? '#2a4156' : variant === 1 ? '#354b60' : '#303f50'
  ctx.fillRect(0, 0, 128, 256)
  for (let y = 6; y < 256; y += 16) {
    for (let x = 6; x < 128; x += 16) {
      ctx.fillStyle = (x + y + variant * 7) % 3 === 0 ? '#39546d' : '#425f79'
      ctx.fillRect(x, y, 11, 9)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  return tex
}

function makeCityEmissiveTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, 128, 256)
  let seed = 123
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  ctx.filter = 'blur(1.2px)'
  for (let y = 6; y < 256; y += 20) {
    for (let x = 6; x < 128; x += 20) {
      if (rand() > 0.74) {
        ctx.fillStyle = rand() > 0.2 ? '#e2b56e' : '#9cc4e4'
        ctx.fillRect(x + 1, y + 1, 8, 7)
      }
    }
  }
  ctx.filter = 'none'
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  return tex
}

export function buildCityEnvironment(M: Materials): EnvironmentRig {
  const sky = createSkyRig()
  const group = new THREE.Group()
  const groundY = -56 // 客房位于 18 层以上：城市地面在室内地面下方 56 米

  // 海湾水面环抱酒店所在的岬角半岛
  const water = createWaterSurface(0.2, 1.0)
  const bayGeo = new THREE.PlaneGeometry(560, 520, 60, 60)
  bayGeo.rotateX(-Math.PI / 2)
  const bay = new THREE.Mesh(bayGeo, water.material)
  bay.position.set(0, groundY - 0.3, -80)
  group.add(bay)

  // 酒店所在的海湾半岛绿地与滨海步道
  const grassMat = new THREE.MeshStandardMaterial({ color: '#6f8d69', roughness: 0.95 })
  const promenadeMat = new THREE.MeshStandardMaterial({ color: '#cfc7b8', roughness: 0.9 })
  group.add(box(72, 0.6, 48, grassMat, 0, groundY - 0.32, -2))
  group.add(box(74, 0.64, 3.5, promenadeMat, 0, groundY - 0.3, -24.5))
  // 对岸城市大陆地块（与窗户相隔约 55 米海湾水面）
  const cityGroundMat = new THREE.MeshStandardMaterial({ color: '#36414d', roughness: 0.95 })
  group.add(box(460, 0.6, 190, cityGroundMat, 0, groundY - 0.32, -152))
  // 对岸岸线护堤
  group.add(box(460, 1.4, 2.0, promenadeMat, 0, groundY + 0.1, -68))

  // 跨海大桥横跨海湾连接半岛与城市西侧
  const bridge = makeGroup(-88, groundY, -24)
  bridge.add(box(160, 1.2, 5.5, M.marbleDark, 0, 24, 0))
  for (const tx of [-42, 42]) {
    bridge.add(box(2.2, 52, 2.2, M.marble, tx, 26, -2.4), box(2.2, 52, 2.2, M.marble, tx, 26, 2.4))
  }
  const bridgeLightMat = new THREE.MeshStandardMaterial({
    color: '#ffe4b0',
    emissive: '#ffbe5c',
    emissiveIntensity: 0.2,
  })
  for (let x = -76; x <= 76; x += 3.5) {
    const bulb = sphere(0.3, bridgeLightMat, x, 25.1, 0)
    bulb.castShadow = false
    bridge.add(bulb)
  }
  const cablePoints: number[] = []
  for (const tx of [-42, 42]) {
    for (let i = -6; i <= 6; i++) {
      if (i === 0) continue
      const anchorX = tx + i * 5
      cablePoints.push(tx, 51, 0, anchorX, 24.6, 0)
    }
  }
  const cableGeo = new THREE.BufferGeometry()
  cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cablePoints, 3))
  bridge.add(new THREE.LineSegments(cableGeo, new THREE.LineBasicMaterial({ color: '#9fb7cc' })))
  group.add(bridge)

  // 海面上的船只点缀
  for (const [bx, bz, s] of [
    [22, -38, 1.2],
    [-34, -46, 1.4],
    [48, -52, 1.0],
  ]) {
    const boat = box(5 * s, 1.2, 1.8 * s, M.ceramicWhite, bx, groundY + 0.3, bz)
    group.add(boat)
  }

  // 对岸城市天际线（隔水远眺，配合场景雾形成层次）
  const facadeTex = [0, 1, 2].map(makeBuildingFacadeTexture)
  const emissiveTex = makeCityEmissiveTexture()
  const facadeMats = facadeTex.map(
    (t, i) =>
      new THREE.MeshStandardMaterial({
        map: t,
        emissiveMap: emissiveTex,
        emissive: '#ffffff',
        emissiveIntensity: 0,
        roughness: 0.38 + i * 0.1,
        metalness: 0.3,
      }),
  )
  const roofMat = new THREE.MeshStandardMaterial({ color: '#232d38', roughness: 0.9 })

  let seed = 555
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 17; col++) {
      if (rand() < 0.22) continue
      const bw = 8 + rand() * 10
      const bd = 8 + rand() * 10
      const isLandmark = row > 2 && rand() > 0.92
      const bh = isLandmark ? 72 + rand() * 26 : 22 + rand() * 40
      const x = -125 + col * 15.5 + (rand() - 0.5) * 3
      const z = -78 - row * 15 - (rand() - 0.5) * 4
      const geo = new THREE.BoxGeometry(bw, bh, bd)
      const uv = geo.attributes.uv
      for (let f = 0; f < 6; f++) {
        const horizSize = f < 2 ? bd : bw
        for (let k = 0; k < 4; k++) {
          const idx = f * 4 + k
          if (f === 2 || f === 3) {
            uv.setXY(idx, 0, 0)
          } else {
            uv.setXY(idx, uv.getX(idx) * (horizSize / 6), uv.getY(idx) * (bh / 5.2))
          }
        }
      }
      const mat = facadeMats[(row + col) % facadeMats.length]
      const building = new THREE.Mesh(geo, [mat, mat, roofMat, roofMat, mat, mat])
      building.position.set(x, groundY + bh / 2, z)
      tagOriginalMaterial(building)
      group.add(building)
    }
  }

  return {
    group,
    skyGroup: sky.group,
    waterUniforms: water.uniforms,
    skyUniforms: sky.skyUniforms,
    starMaterial: sky.starMaterial,
    nightGlowMaterials: [...facadeMats, bridgeLightMat],
    update: (elapsed) => {
      water.uniforms.uTime.value = elapsed
    },
  }
}
