<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import {
  createMaterials,
  disposeLibraryResources,
  disposeObject3D,
  getLibraryResources,
  sharedClayGlassMaterial,
  sharedClayMaterial,
  type Materials,
} from '@/three/materials'
import { buildRoomByType, type BuiltRoom } from '@/three/roomLayouts'
import {
  createDimensionGroup,
  disposeDimensionGroup,
  renderPostcard,
  type PostcardMeta,
} from '@/three/viewerHelpers'
import type { Room, TimeOfDay, Vec3Tuple, ViewPresetKey } from '@/types/hotel'

const props = defineProps<{
  room: Room
  timeOfDay: TimeOfDay
  whiteModel: boolean
  autoRotate: boolean
  showHotspots: boolean
  showDimensions: boolean
  activeHotspotId: string | null
}>()

const emit = defineEmits<{
  ready: []
  error: [message: string]
  'select-hotspot': [id: string]
  'hotspots-meta': [payload: { id: string; x: number; z: number }[]]
}>()

interface MarkerMeta {
  id: string
  title: string
  anchor: THREE.Vector3
}

interface LightTarget {
  sunColor: THREE.Color
  sunIntensity: number
  sunPos: THREE.Vector3
  hemiSky: THREE.Color
  hemiGround: THREE.Color
  hemiIntensity: number
  skyTop: THREE.Color
  skyMid: THREE.Color
  skyBottom: THREE.Color
  waterDeep: THREE.Color
  waterShallow: THREE.Color
  lampFactor: number
  exposure: number
  starOpacity: number
  cityGlow: number
  envIntensity: number
}

const TIME_PRESETS: Record<TimeOfDay, LightTarget> = {
  morning: {
    sunColor: new THREE.Color('#ffdfad'),
    sunIntensity: 2.2,
    sunPos: new THREE.Vector3(-26, 17, -44),
    hemiSky: new THREE.Color('#d5ecff'),
    hemiGround: new THREE.Color('#b7a288'),
    hemiIntensity: 0.88,
    skyTop: new THREE.Color('#5599cf'),
    skyMid: new THREE.Color('#d3eaf6'),
    skyBottom: new THREE.Color('#ffdbb3'),
    waterDeep: new THREE.Color('#145e78'),
    waterShallow: new THREE.Color('#44b5c2'),
    lampFactor: 0.35,
    exposure: 1.04,
    starOpacity: 0,
    cityGlow: 0,
    envIntensity: 0.55,
  },
  afternoon: {
    sunColor: new THREE.Color('#fff7e8'),
    sunIntensity: 2.9,
    sunPos: new THREE.Vector3(18, 40, -26),
    hemiSky: new THREE.Color('#e0f2ff'),
    hemiGround: new THREE.Color('#cbbba0'),
    hemiIntensity: 1.02,
    skyTop: new THREE.Color('#3786cc'),
    skyMid: new THREE.Color('#a7d7f3'),
    skyBottom: new THREE.Color('#e7f4fb'),
    waterDeep: new THREE.Color('#0b6384'),
    waterShallow: new THREE.Color('#35c1d0'),
    lampFactor: 0.06,
    exposure: 1.0,
    starOpacity: 0,
    cityGlow: 0,
    envIntensity: 0.62,
  },
  dusk: {
    sunColor: new THREE.Color('#ff9658'),
    sunIntensity: 1.95,
    sunPos: new THREE.Vector3(-34, 8, -48),
    hemiSky: new THREE.Color('#a28cc2'),
    hemiGround: new THREE.Color('#6d5048'),
    hemiIntensity: 0.58,
    skyTop: new THREE.Color('#2b3b69'),
    skyMid: new THREE.Color('#b76e8e'),
    skyBottom: new THREE.Color('#ffab73'),
    waterDeep: new THREE.Color('#1a3456'),
    waterShallow: new THREE.Color('#6c70a0'),
    lampFactor: 0.88,
    exposure: 1.12,
    starOpacity: 0.3,
    cityGlow: 0.16,
    envIntensity: 0.45,
  },
  night: {
    sunColor: new THREE.Color('#7ea8e8'),
    sunIntensity: 0.7,
    sunPos: new THREE.Vector3(18, 34, -40),
    hemiSky: new THREE.Color('#5a7fae'),
    hemiGround: new THREE.Color('#35313d'),
    hemiIntensity: 0.5,
    skyTop: new THREE.Color('#061224'),
    skyMid: new THREE.Color('#10294a'),
    skyBottom: new THREE.Color('#23466e'),
    waterDeep: new THREE.Color('#071d33'),
    waterShallow: new THREE.Color('#134b6a'),
    lampFactor: 1.0,
    exposure: 1.2,
    starOpacity: 0.95,
    cityGlow: 1.0,
    envIntensity: 0.3,
  },
}

const STUDIO_TARGET: LightTarget = {
  sunColor: new THREE.Color('#fffaf2'),
  sunIntensity: 2.8,
  sunPos: new THREE.Vector3(-16, 22, 14),
  hemiSky: new THREE.Color('#f2f5f8'),
  hemiGround: new THREE.Color('#b8afa0'),
  hemiIntensity: 0.62,
  skyTop: new THREE.Color('#e9eef2'),
  skyMid: new THREE.Color('#eef2f6'),
  skyBottom: new THREE.Color('#f6f4ef'),
  waterDeep: new THREE.Color('#5b8ea6'),
  waterShallow: new THREE.Color('#8ec5d6'),
  lampFactor: 0,
  exposure: 0.96,
  starOpacity: 0,
  cityGlow: 0,
  envIntensity: 0.15,
}

const containerRef = ref<HTMLDivElement | null>(null)
const failed = ref(false)
const loadingRoom = ref(true)
const markerMetas = ref<MarkerMeta[]>([])
const markerEls = new Map<string, HTMLButtonElement>()

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let controls: OrbitControls | null = null
let hemiLight: THREE.HemisphereLight | null = null
let sunLight: THREE.DirectionalLight | null = null
let roomContainer: THREE.Group | null = null
let built: BuiltRoom | null = null
let dimensionGroup: THREE.Group | null = null
let shadowCatcher: THREE.Mesh | null = null
let materials: Materials | null = null
let libraryMaterials: Set<THREE.Material> | undefined
let libraryTextures: Set<THREE.Texture> | undefined
let pmremTexture: THREE.Texture | null = null
let pmremGenerator: THREE.PMREMGenerator | null = null
let resizeObserver: ResizeObserver | null = null
let animationId = 0
let lastTime = performance.now()
let activeTween: {
  start: number
  duration: number
  fromPos: THREE.Vector3
  toPos: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
} | null = null

const currentLight = {
  sunIntensity: 2.2,
  hemiIntensity: 0.88,
  lampFactor: 0.35,
  exposure: 1.04,
  starOpacity: 0,
  cityGlow: 0,
  envIntensity: 0.55,
}

const setMarkerRef = (id: string, el: unknown) => {
  if (el instanceof HTMLButtonElement) markerEls.set(id, el)
  else markerEls.delete(id)
}

function tweenTo(pose: Vec3Tuple, duration = 1150) {
  if (!camera || !controls) return
  activeTween = {
    start: performance.now(),
    duration,
    fromPos: camera.position.clone(),
    toPos: new THREE.Vector3(...pose.position),
    fromTarget: controls.target.clone(),
    toTarget: new THREE.Vector3(...pose.target),
  }
}

function applyWhiteModel(enabled: boolean) {
  if (!built) return
  const fadeMeshes = new Set(built.fadeWalls.map((w) => w.mesh))

  built.fadeWalls.forEach((fw) => {
    if (enabled) {
      if (!fw.mesh.userData.clayMat) {
        fw.mesh.userData.clayMat = new THREE.MeshStandardMaterial({
          color: '#e6e1d8',
          roughness: 0.88,
          transparent: true,
          opacity: 1,
        })
      }
      fw.material = fw.mesh.userData.clayMat as THREE.MeshStandardMaterial
      fw.mesh.material = fw.material
      fw.mesh.castShadow = false
    } else {
      const orig = fw.mesh.userData.originalMaterial as THREE.MeshStandardMaterial
      fw.material = orig
      fw.mesh.material = orig
    }
  })

  built.interiorGroup.traverse((obj) => {
    if (obj instanceof THREE.Mesh && !fadeMeshes.has(obj)) {
      if (enabled) {
        obj.material = obj.userData.isGlass ? sharedClayGlassMaterial : sharedClayMaterial
      } else {
        const orig = obj.userData.originalMaterial as THREE.Material | undefined
        if (orig) obj.material = orig
      }
    }
  })

  built.outdoorGroup.visible = !enabled
  built.environment.skyGroup.visible = !enabled
  if (shadowCatcher) shadowCatcher.visible = enabled
  if (renderer) renderer.setClearColor(0x000000, enabled ? 0 : 1)
  // 白模模式把墙面强制淡化阈值放开，由轨道相机控制（墙材质 opacity 由主循环处理）
}

function disposeCurrentRoom() {
  if (roomContainer && scene) {
    scene.remove(roomContainer)
  }
  if (built) {
    disposeObject3D(built.interiorGroup, libraryMaterials, libraryTextures)
    disposeObject3D(built.outdoorGroup, libraryMaterials, libraryTextures)
    disposeObject3D(built.environment.skyGroup, libraryMaterials, libraryTextures)
    built.fadeWalls.forEach((fw) => {
      const clay = fw.mesh.userData.clayMat as THREE.Material | undefined
      clay?.dispose()
    })
  }
  if (dimensionGroup) {
    disposeDimensionGroup(dimensionGroup)
    dimensionGroup = null
  }
  if (shadowCatcher) {
    shadowCatcher.geometry.dispose()
    ;(shadowCatcher.material as THREE.Material).dispose()
    shadowCatcher.removeFromParent()
    shadowCatcher = null
  }
  built = null
  roomContainer = null
  markerEls.clear()
}

function buildRoom(room: Room) {
  if (!scene || !materials) return
  loadingRoom.value = true
  disposeCurrentRoom()

  const next = buildRoomByType(materials, room.id, room.dimensions)
  const container = new THREE.Group()
  container.add(next.interiorGroup, next.outdoorGroup, next.environment.skyGroup)
  scene.add(container)

  built = next
  roomContainer = container
  dimensionGroup = createDimensionGroup(room.dimensions.width, room.dimensions.depth, room.dimensions.height)
  dimensionGroup.visible = props.showDimensions
  container.add(dimensionGroup)

  const metas: MarkerMeta[] = []
  const payload: { id: string; x: number; z: number }[] = []
  room.hotspots.forEach((h) => {
    const anchor = next.hotspotAnchors.get(h.id)
    if (anchor) {
      metas.push({ id: h.id, title: h.title, anchor })
      payload.push({ id: h.id, x: anchor.x, z: anchor.z })
    }
  })
  markerMetas.value = metas
  emit('hotspots-meta', payload)

  // 切换房型立即对齐光照目标
  applyLighting(1)
  applyWhiteModel(props.whiteModel)
  tweenTo(next.presets.overview, 1250)

  requestAnimationFrame(() => {
    loadingRoom.value = false
  })
}

function applyLighting(alpha: number) {
  if (!built || !hemiLight || !sunLight || !scene || !materials || !renderer) return
  const target = props.whiteModel ? STUDIO_TARGET : TIME_PRESETS[props.timeOfDay]
  const k = alpha

  sunLight.color.lerp(target.sunColor, k)
  sunLight.intensity += (target.sunIntensity - sunLight.intensity) * k
  sunLight.position.lerp(target.sunPos, k)
  hemiLight.color.lerp(target.hemiSky, k)
  hemiLight.groundColor.lerp(target.hemiGround, k)
  hemiLight.intensity += (target.hemiIntensity - hemiLight.intensity) * k

  const skyU = built.environment.skyUniforms
  skyU.uTopColor.value.lerp(target.skyTop, k)
  skyU.uMidColor.value.lerp(target.skyMid, k)
  skyU.uBottomColor.value.lerp(target.skyBottom, k)
  if (scene.fog instanceof THREE.Fog) {
    scene.fog.color.lerp(skyU.uBottomColor.value, k)
  }

  const wU = built.environment.waterUniforms
  if (wU) {
    wU.uDeepColor.value.lerp(target.waterDeep, k)
    wU.uShallowColor.value.lerp(target.waterShallow, k)
    wU.uSkyColor.value.lerp(skyU.uMidColor.value, k)
    wU.uSunColor.value.lerp(sunLight.color, k)
    wU.uSunDirection.value.copy(sunLight.position).normalize()
  }

  currentLight.lampFactor += (target.lampFactor - currentLight.lampFactor) * k
  currentLight.exposure += (target.exposure - currentLight.exposure) * k
  currentLight.starOpacity += (target.starOpacity - currentLight.starOpacity) * k
  currentLight.cityGlow += (target.cityGlow - currentLight.cityGlow) * k
  currentLight.envIntensity += (target.envIntensity - currentLight.envIntensity) * k

  built.lampLights.forEach(({ light, nightIntensity }) => {
    light.intensity += (nightIntensity * currentLight.lampFactor - light.intensity) * Math.min(1, k * 2)
  })

  scene.environmentIntensity = currentLight.envIntensity
  renderer.toneMappingExposure = currentLight.exposure

  materials.bulbWarm.emissiveIntensity = 0.2 + currentLight.lampFactor * 2.2
  materials.ledWarm.emissiveIntensity = 0.12 + currentLight.lampFactor * 1.25
  materials.paperShade.emissiveIntensity = 0.05 + currentLight.lampFactor * 0.85
  materials.ledCool.emissiveIntensity = 0.1 + currentLight.lampFactor * 1.5

  if (built.environment.starMaterial) {
    built.environment.starMaterial.opacity = currentLight.starOpacity
  }
  const isCity = props.room.id === 'executive-suite'
  built.environment.nightGlowMaterials.forEach((m) => {
    const goal = isCity ? currentLight.cityGlow * 0.85 : currentLight.lampFactor * 2.2
    m.emissiveIntensity += (goal - m.emissiveIntensity) * Math.min(1, k * 2)
  })
}

const tempVec = new THREE.Vector3()
const camDirVec = new THREE.Vector3()

function updateWallFade(dt: number) {
  if (!built || !camera) return
  camDirVec.copy(camera.position)
  camDirVec.y = 0
  const len = camDirVec.length()
  if (len < 0.001) return
  camDirVec.divideScalar(len)

  built.fadeWalls.forEach((fw) => {
    const facing = fw.normal.dot(camDirVec)
    const goalOpacity = facing > 0.3 ? (props.whiteModel ? 0.035 : 0.05) : 1
    const prevOpacity = fw.material.opacity
    const rawOpacity = prevOpacity + (goalOpacity - prevOpacity) * Math.min(1, dt * 8)
    const nextOpacity = THREE.MathUtils.clamp(rawOpacity, 0.03, 1)
    if (Math.abs(nextOpacity - prevOpacity) > 0.0005) {
      fw.material.opacity = nextOpacity
      // Three.js 仅在材质 version 变化时重新上传 opacity uniform
      fw.material.needsUpdate = true
    }
    fw.material.depthWrite = nextOpacity > 0.65
    fw.mesh.castShadow = nextOpacity > 0.5 && !props.whiteModel
  })
}

function updateHotspotProjection() {
  if (!camera || !containerRef.value) return
  const w = containerRef.value.clientWidth
  const h = containerRef.value.clientHeight
  const show = props.showHotspots && !props.whiteModel

  markerMetas.value.forEach((meta) => {
    const el = markerEls.get(meta.id)
    if (!el) return
    if (!show) {
      el.style.opacity = '0'
      el.style.pointerEvents = 'none'
      return
    }
    tempVec.copy(meta.anchor).project(camera!)
    const sx = (tempVec.x * 0.5 + 0.5) * w
    const sy = (-tempVec.y * 0.5 + 0.5) * h
    const onScreen = tempVec.z < 1 && sx > 12 && sx < w - 12 && sy > 12 && sy < h - 12
    el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`
    el.style.opacity = onScreen ? '1' : '0'
    el.style.pointerEvents = onScreen ? 'auto' : 'none'
  })
}

function animate(now: number) {
  animationId = requestAnimationFrame(animate)
  if (!renderer || !scene || !camera || !controls) return

  const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05))
  lastTime = now
  const elapsed = now / 1000

  if (document.hidden) return

  if (activeTween) {
    const t = Math.min(1, (now - activeTween.start) / activeTween.duration)
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    camera.position.lerpVectors(activeTween.fromPos, activeTween.toPos, ease)
    controls.target.lerpVectors(activeTween.fromTarget, activeTween.toTarget, ease)
    if (t >= 1) activeTween = null
  }

  controls.autoRotate = props.autoRotate && !activeTween
  controls.update()

  if (built) {
    built.update(elapsed)
    updateWallFade(dt)
  }
  applyLighting(Math.min(1, dt * 3.2))
  updateHotspotProjection()

  renderer.render(scene, camera)
}

onMounted(() => {
  const container = containerRef.value
  if (!container) return

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
  } catch {
    failed.value = true
    emit('error', '当前设备或浏览器未开启 WebGL 硬件加速，无法渲染 3D 场景。')
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.className = 'block h-full w-full touch-none'
  container.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  scene.fog = new THREE.Fog('#dceef7', 62, 235)
  camera = new THREE.PerspectiveCamera(42, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 600)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.minDistance = 1.2
  controls.maxDistance = 44
  controls.maxPolarAngle = Math.PI * 0.495
  controls.minPolarAngle = 0.02
  controls.rotateSpeed = 0.8
  controls.zoomSpeed = 0.9
  controls.screenSpacePanning = true
  controls.autoRotateSpeed = 0.75
  controls.addEventListener('start', () => {
    activeTween = null
  })

  // 室内环境反射（PMREM 预滤波，无需外部 HDR 贴图）
  pmremGenerator = new THREE.PMREMGenerator(renderer)
  const roomEnv = new RoomEnvironment()
  pmremTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture
  scene.environment = pmremTexture
  scene.environmentIntensity = 0.55
  roomEnv.dispose()

  hemiLight = new THREE.HemisphereLight('#d5ecff', '#b7a288', 0.88)
  scene.add(hemiLight)

  sunLight = new THREE.DirectionalLight('#ffe0b0', 2.2)
  sunLight.position.set(-26, 17, -44)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.set(2048, 2048)
  sunLight.shadow.camera.left = -15
  sunLight.shadow.camera.right = 15
  sunLight.shadow.camera.top = 15
  sunLight.shadow.camera.bottom = -15
  sunLight.shadow.camera.near = 1
  sunLight.shadow.camera.far = 120
  sunLight.shadow.bias = -0.0004
  sunLight.shadow.normalBias = 0.025
  sunLight.shadow.radius = 2.5
  sunLight.target.position.set(0, 0, -1.5)
  scene.add(sunLight, sunLight.target)

  // 白模模式下的接地阴影承接面（在蓝图网格上投出柔和投影）
  shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.ShadowMaterial({ color: 0x16324a, opacity: 0.2 }),
  )
  shadowCatcher.rotation.x = -Math.PI / 2
  shadowCatcher.position.y = -0.56
  shadowCatcher.receiveShadow = true
  shadowCatcher.visible = false
  scene.add(shadowCatcher)

  materials = createMaterials()
  const lib = getLibraryResources(materials)
  libraryMaterials = lib.materials
  libraryTextures = lib.textures
  buildRoom(props.room)

  resizeObserver = new ResizeObserver(() => {
    if (!container || !renderer || !camera) return
    const w = container.clientWidth
    const h = container.clientHeight
    if (w === 0 || h === 0) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  })
  resizeObserver.observe(container)

  lastTime = performance.now()
  animationId = requestAnimationFrame(animate)
  ;(window as unknown as Record<string, unknown>).__starlanTour = {
    getState: () => ({
      camera: camera ? camera.position.toArray() : null,
      walls: built
        ? built.fadeWalls.map((w) => ({
            normal: w.normal.toArray(),
            opacity: w.material.opacity,
            transparent: w.material.transparent,
            meshOpacity: (w.mesh.material as THREE.Material).opacity,
            pos: w.mesh.position.toArray(),
          }))
        : [],
      room: props.room.id,
    }),
  }
  emit('ready')
})

watch(
  () => props.room.id,
  () => {
    if (renderer) buildRoom(props.room)
  },
)

watch(
  () => props.whiteModel,
  (val) => applyWhiteModel(val),
)

watch(
  () => props.showDimensions,
  (val) => {
    if (dimensionGroup) dimensionGroup.visible = val
  },
)

onBeforeUnmount(() => {
  delete (window as unknown as Record<string, unknown>).__starlanTour
  cancelAnimationFrame(animationId)
  resizeObserver?.disconnect()
  controls?.dispose()
  disposeCurrentRoom()
  if (materials) disposeLibraryResources(materials)
  pmremTexture?.dispose()
  pmremGenerator?.dispose()
  renderer?.dispose()
  if (renderer?.domElement.parentElement) {
    renderer.domElement.parentElement.removeChild(renderer.domElement)
  }
  renderer = null
  scene = null
  camera = null
  controls = null
})

function setViewPreset(key: ViewPresetKey) {
  if (!built) return
  if (dimensionGroup?.userData.heightGroup) {
    ;(dimensionGroup.userData.heightGroup as THREE.Object3D).visible = key !== 'plan'
  }
  tweenTo(built.presets[key], 1150)
}

function focusHotspot(id: string) {
  if (!built || !camera || !controls) return
  const anchor = built.hotspotAnchors.get(id)
  if (!anchor) return
  // 从当前相机水平方向看向目标点，距离拉近到合适观赏范围
  const dir = new THREE.Vector3().subVectors(camera.position, anchor)
  dir.y = 0
  if (dir.lengthSq() < 0.01) dir.set(0.5, 0, 1)
  dir.normalize()
  const dist = THREE.MathUtils.clamp(camera.position.distanceTo(anchor) * 0.48, 3.0, 6.2)
  const toPos = new THREE.Vector3(
    anchor.x + dir.x * dist,
    Math.max(anchor.y + 1.25, 1.85),
    anchor.z + dir.z * dist,
  )
  tweenTo({ position: [toPos.x, toPos.y, toPos.z], target: [anchor.x, anchor.y * 0.85, anchor.z] }, 950)
}

function capture(meta: PostcardMeta): string | null {
  if (!renderer || !scene || !camera) return null
  const prevVisible = dimensionGroup ? dimensionGroup.visible : false
  if (dimensionGroup) dimensionGroup.visible = false
  const result = renderPostcard(renderer, scene, camera, meta)
  if (dimensionGroup) dimensionGroup.visible = prevVisible
  return result
}

defineExpose({
  setViewPreset,
  focusHotspot,
  capture,
})
</script>

<template>
  <div
    class="relative h-full w-full overflow-hidden select-none transition-colors duration-700"
    :class="
      whiteModel
        ? 'bg-[#e8edf2] bg-[linear-gradient(rgba(28,85,111,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(28,85,111,0.08)_1px,transparent_1px)] bg-[size:28px_28px]'
        : timeOfDay === 'night'
          ? 'bg-[radial-gradient(circle_at_50%_38%,#1d3c58_0%,#0b1d2e_62%,#07131e_100%)]'
          : timeOfDay === 'dusk'
            ? 'bg-[radial-gradient(circle_at_50%_38%,#7b657d_0%,#3a425f_58%,#1c283d_100%)]'
            : 'bg-[radial-gradient(circle_at_50%_32%,#f3f5f6_0%,#d7e4ea_62%,#bfd1db_100%)]'
    "
  >
    <div ref="containerRef" class="absolute inset-0 cursor-grab active:cursor-grabbing" />

    <!-- 3D 讲解热点（位置由 rAF 直接写 transform，避免每帧触发 Vue 重渲染） -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <button
        v-for="(h, index) in markerMetas"
        :key="h.id"
        :ref="(el) => setMarkerRef(h.id, el)"
        type="button"
        class="group hotspot-marker absolute left-0 top-0 flex items-center focus:outline-none"
        :class="{ 'is-active': activeHotspotId === h.id }"
        :style="{ opacity: 0 }"
        :aria-label="`查看讲解：${h.title}`"
        @click.stop="emit('select-hotspot', h.id)"
      >
        <span class="hotspot-dot">
          {{ String(index + 1).padStart(2, '0') }}
        </span>
        <span class="hotspot-label">
          {{ h.title }}
        </span>
      </button>
    </div>

    <div v-if="loadingRoom" class="pointer-events-none absolute inset-0 flex items-center justify-center bg-ocean-950/10 backdrop-blur-[2px]">
      <div class="flex items-center gap-3 rounded-full bg-ocean-950/85 px-5 py-3 text-xs font-medium tracking-wider text-white shadow-soft">
        <span class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-champagne-300 border-t-transparent" />
        正在构建 {{ room.name }} 三维场景…
      </div>
    </div>

    <div v-if="failed" class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ocean-950/90 p-8 text-center text-white">
      <img :src="room.images[0].src" :alt="room.name" class="max-h-56 rounded-xl object-cover opacity-85" />
      <p class="max-w-md text-sm leading-relaxed text-white/85">
        当前浏览器未开启 WebGL 硬件加速，暂时无法实时渲染 3D 模型。您仍可查看实景照片与平面户型图，或在 Chrome / Edge 设置中开启「使用图形加速」后刷新。
      </p>
    </div>
  </div>
</template>

<style scoped>
.hotspot-marker {
  transition: opacity 0.2s ease;
  will-change: transform;
  z-index: 5;
}

.hotspot-dot {
  position: relative;
  display: flex;
  height: 34px;
  width: 34px;
  margin-left: -17px;
  margin-top: -17px;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(11, 43, 62, 0.92);
  border: 1.5px solid #d4b87c;
  color: #f5e7c8;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  box-shadow: 0 6px 20px rgba(6, 26, 38, 0.35);
  backdrop-filter: blur(6px);
  transition: all 0.25s ease;
}

.hotspot-dot::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 999px;
  border: 1px solid rgba(212, 184, 124, 0.55);
  animation: hotspot-ping 2.4s ease-out infinite;
  pointer-events: none;
}

.hotspot-marker::after {
  content: '';
  position: absolute;
  left: -0.5px;
  top: 16px;
  width: 1.5px;
  height: 14px;
  background: linear-gradient(to bottom, rgba(212, 184, 124, 0.95), rgba(212, 184, 124, 0.1));
  pointer-events: none;
}

.hotspot-label {
  margin-left: -10px;
  margin-top: -17px;
  white-space: nowrap;
  border-radius: 999px;
  background: rgba(250, 249, 246, 0.94);
  color: #0b2b3e;
  padding: 6px 12px 6px 18px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 6px 18px rgba(11, 43, 62, 0.18);
  backdrop-filter: blur(8px);
  opacity: 0;
  transform: translateX(-6px);
  transition: all 0.22s ease;
  pointer-events: none;
}

.hotspot-marker:hover,
.hotspot-marker.is-active {
  z-index: 20;
}

.hotspot-marker:hover .hotspot-label,
.hotspot-marker.is-active .hotspot-label {
  opacity: 1;
  transform: translateX(0);
}

.hotspot-marker.is-active .hotspot-dot {
  background: #c5a35e;
  color: #0b2b3e;
  transform: scale(1.12);
}

@keyframes hotspot-ping {
  0% {
    transform: scale(0.85);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.65);
    opacity: 0;
  }
}
</style>
