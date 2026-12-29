<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { getRoomById, rooms } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import type { RoomId, TimeOfDay, ViewPresetKey } from '@/types/hotel'
import { formatMoney } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'
import RoomTourScene from './three/RoomTourScene.vue'

const props = defineProps<{
  roomId: RoomId
}>()

const emit = defineEmits<{
  'switch-room': [id: RoomId]
  'book-room': [id: RoomId]
  'open-detail': [id: RoomId]
}>()

const ui = useUiStore()
const sceneRef = ref<InstanceType<typeof RoomTourScene> | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)

const localRoomId = ref<RoomId>(props.roomId)
const currentRoom = computed(() => getRoomById(localRoomId.value))

const timeOfDay = ref<TimeOfDay>('dusk')
const activePreset = ref<ViewPresetKey>('overview')
const whiteModel = ref(false)
const autoRotate = false
const autoRotateRef = ref(autoRotate)
const showHotspots = ref(true)
const showDimensions = ref(false)
const activeHotspotId = ref<string | null>(null)
const isFullscreen = ref(false)
const isCapturing = ref(false)
const hotspotAnchors = ref<{ id: string; x: number; z: number }[]>([])

const timeOptions: { key: TimeOfDay; label: string; time: string; icon: string }[] = [
  { key: 'morning', label: '晨光', time: '07:00', icon: 'sunrise' },
  { key: 'afternoon', label: '午后', time: '12:30', icon: 'sun' },
  { key: 'dusk', label: '暮色', time: '18:15', icon: 'sunset' },
  { key: 'night', label: '星夜', time: '22:00', icon: 'moon' },
]

const presetOptions: { key: ViewPresetKey; label: string; icon: string }[] = [
  { key: 'overview', label: '全景', icon: 'compass' },
  { key: 'window', label: '观景', icon: 'eye' },
  { key: 'detail', label: '特写', icon: 'bed' },
  { key: 'plan', label: '顶视', icon: 'layers' },
]

const timeLabel = computed(() => {
  const t = timeOptions.find((o) => o.key === timeOfDay.value)
  return t ? `${t.label} ${t.time}` : ''
})

const viewLabelForWindow = computed(() => {
  switch (currentRoom.value.id) {
    case 'garden-room':
      return '庭院景观面'
    case 'pool-villa':
      return '泳池 / 海景面'
    case 'executive-suite':
      return '海湾天际线面'
    default:
      return '180° 海景面'
  }
})

watch(
  () => props.roomId,
  (id) => {
    localRoomId.value = id
  },
)

watch(currentRoom, () => {
  activeHotspotId.value = null
  activePreset.value = 'overview'
  showDimensions.value = false
  whiteModel.value = false
})

const activeHotspot = computed(
  () => currentRoom.value.hotspots.find((h) => h.id === activeHotspotId.value) ?? currentRoom.value.hotspots[0],
)

const handlePreset = (key: ViewPresetKey) => {
  activePreset.value = key
  whiteModel.value = false
  if (key === 'plan') {
    showDimensions.value = true
  }
  sceneRef.value?.setViewPreset(key)
}

const handleHotspotSelect = (id: string, focusCamera = true) => {
  activeHotspotId.value = id
  whiteModel.value = false
  if (focusCamera) {
    sceneRef.value?.focusHotspot(id)
  }
  whiteModel.value = false
  nextTick(() => {
    const el = document.getElementById(`tour-hotspot-item-${id}`)
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })
}

const focusHotspotFromList = (id: string) => {
  handleHotspotSelect(id, true)
}

const switchRoom = (id: RoomId) => {
  if (id === localRoomId.value) return
  localRoomId.value = id
  emit('switch-room', id)
}

const toggleWhiteModel = () => {
  whiteModel.value = !whiteModel.value
}

const toggleFullscreen = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else {
      await panelRef.value?.requestFullscreen()
    }
  } catch {
    ui.pushToast('当前环境不支持全屏模式，可直接使用最大化窗口演示')
  }
}

const handleFullscreenChange = () => {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

onMounted(() => document.addEventListener('fullscreenchange', handleFullscreenChange))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', handleFullscreenChange))

const downloadPostcard = () => {
  if (isCapturing.value || !sceneRef.value) return
  isCapturing.value = true
  try {
    const dataUrl = sceneRef.value.capture({
      roomName: currentRoom.value.name,
      areaLabel: currentRoom.value.areaLabel,
      bed: currentRoom.value.bed,
      priceText: `¥${formatMoney(currentRoom.value.price)} / 晚起`,
      sceneLabel: whiteModel.value ? '建筑白模模式' : '实景材质渲染',
      timeLabel: timeLabel.value,
    })
    if (dataUrl) {
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `星澜港湾-${currentRoom.value.name}-3D视角.png`
      link.click()
      ui.pushToast('已保存当前视角的 3D 看房明信片')
    }
  } finally {
    window.setTimeout(() => {
      isCapturing.value = false
    }, 400)
  }
}

const planBounds = computed(() => {
  const W = currentRoom.value.dimensions.width
  const D = currentRoom.value.dimensions.depth
  const td = currentRoom.value.dimensions.terraceDepth
  const totalD = D + td
  const halfW = W / 2 + 0.6
  const topZ = -D / 2 - td - 0.35
  return {
    W,
    D,
    td,
    totalD,
    halfW,
    viewBox: `${-halfW} ${topZ} ${W + 1.2} ${totalD + 1.5}`,
  }
})

const shapeClass = (kind: string) => {
  switch (kind) {
    case 'rug':
      return 'fill-sand-200/70 stroke-none'
    case 'tea':
      return 'fill-sand-200/90 stroke-sand-300'
    case 'bed':
      return 'fill-white stroke-ocean-700/50'
    case 'sofa':
      return 'fill-[#d8cbb8] stroke-ocean-900/30'
    case 'bath':
      return 'fill-sky-100 stroke-sky-700/50'
    case 'shower':
      return 'fill-sky-50 stroke-sky-700/40'
    case 'vanity':
      return 'fill-[#e4e9ec] stroke-ocean-900/30'
    case 'desk':
      return 'fill-[#e8dfd0] stroke-ocean-900/30'
    case 'partition':
      return 'fill-ocean-900/55 stroke-none'
    default:
      return 'fill-white stroke-ocean-900/30'
  }
}
</script>

<template>
  <div
    class="fixed inset-0 z-[80] bg-ocean-950/85 backdrop-blur-md lg:p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="`${currentRoom.name} 3D 云看房`"
  >
    <div
      ref="panelRef"
      class="relative flex h-full w-full flex-col overflow-hidden bg-ocean-950 shadow-2xl lg:rounded-2xl lg:border lg:border-white/10"
    >
      <!-- 顶栏 -->
      <header class="shrink-0 border-b border-white/10 bg-ocean-950 px-3.5 py-2.5 sm:px-5 lg:flex lg:h-[72px] lg:items-center lg:gap-4 lg:px-6 lg:py-0">
        <div class="flex items-center justify-between gap-3">
          <div class="flex min-w-0 items-center gap-2.5 text-white sm:gap-3">
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-champagne-300 sm:h-10 sm:w-10">
              <BaseIcon name="cube" :size="20" />
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h2 class="truncate font-serif text-base font-semibold sm:text-lg">3D 云看房</h2>
                <span class="hidden shrink-0 rounded-full border border-champagne-400/35 bg-champagne-400/10 px-2.5 py-0.5 text-[10px] tracking-wider text-champagne-300 md:inline-block">
                  实时三维渲染 · 米制等比建模
                </span>
              </div>
              <p class="hidden text-[11px] text-white/50 sm:block">单指/左键旋转 · 双指/滚轮缩放 · 点击编号看讲解</p>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:bg-white/10 hover:text-white sm:h-11 sm:w-11"
              :title="isFullscreen ? '退出全屏' : '全屏演示'"
              :aria-label="isFullscreen ? '退出全屏' : '全屏演示'"
              @click="toggleFullscreen"
            >
              <BaseIcon :name="isFullscreen ? 'minimize' : 'expand'" :size="17" />
            </button>
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:h-11 sm:w-11"
              aria-label="关闭 3D 云看房"
              @click="ui.closeModal()"
            >
              <BaseIcon name="close" :size="20" />
            </button>
          </div>
        </div>

        <!-- 房型切换：手机第二行横滑，桌面嵌入同一行 -->
        <div class="mt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar lg:mx-auto lg:mt-0 lg:w-auto">
          <button
            v-for="room in rooms"
            :key="room.id"
            type="button"
            class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all lg:py-2"
            :class="
              room.id === localRoomId
                ? 'bg-champagne-400 text-ocean-950 shadow-gold'
                : 'bg-white/10 text-white/75 hover:bg-white/15 hover:text-white'
            "
            @click="switchRoom(room.id)"
          >
            {{ room.name }}
            <span class="ml-1 hidden opacity-70 xl:inline">{{ room.areaLabel.split('（')[0] }}</span>
          </button>
        </div>
        <div class="hidden w-24 shrink-0 lg:block" aria-hidden="true" />
      </header>

      <div class="flex min-h-0 flex-1 flex-col lg:flex-row">
        <!-- 三维视口 -->
        <div class="relative h-[46vh] min-h-[320px] shrink-0 overflow-hidden lg:h-auto lg:min-h-0 lg:flex-1">
          <RoomTourScene
            ref="sceneRef"
            :room="currentRoom"
            :time-of-day="timeOfDay"
            :white-model="whiteModel"
            :auto-rotate="autoRotateRef"
            :show-hotspots="showHotspots"
            :show-dimensions="showDimensions"
            :active-hotspot-id="activeHotspotId"
            @select-hotspot="handleHotspotSelect($event, true)"
            @hotspots-meta="hotspotAnchors = $event"
          />

          <!-- 左上角房型与时段信息 -->
          <div class="pointer-events-none absolute left-2.5 top-2.5 rounded-xl bg-ocean-950/80 px-3 py-2 text-white shadow-lg backdrop-blur-md sm:left-4 sm:top-4 sm:max-w-xs sm:rounded-2xl sm:p-4">
            <p class="hidden text-[10px] font-medium tracking-[0.22em] text-champagne-300 sm:block">{{ currentRoom.enName }}</p>
            <h3 class="font-serif text-sm font-semibold sm:mt-0.5 sm:text-xl">{{ currentRoom.name }}</h3>
            <p class="mt-1 hidden text-xs text-white/70 sm:block">
              {{ currentRoom.areaLabel }} · {{ currentRoom.viewLabel }} · {{ timeLabel }}
            </p>
            <div class="mt-1.5 hidden items-center gap-1.5 text-[10px] text-champagne-200 sm:flex">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              实时渲染中 · 1 单位 = 1 米
            </div>
          </div>

          <!-- 视角与模式工具栏：手机端为右上角紧凑横滑条 -->
          <div class="absolute right-2.5 top-2.5 flex max-w-[62%] flex-nowrap items-center justify-end gap-1.5 overflow-x-auto no-scrollbar sm:right-4 sm:top-4 sm:max-w-[250px] sm:flex-wrap">
            <div class="flex shrink-0 items-center gap-0.5 rounded-xl bg-ocean-950/85 p-1 shadow-lg backdrop-blur-md sm:flex-wrap sm:justify-end sm:gap-1 sm:rounded-2xl sm:p-1.5">
              <button
                v-for="p in presetOptions"
                :key="p.key"
                type="button"
                class="flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium transition-all sm:h-10 sm:gap-1.5 sm:rounded-xl sm:px-2.5"
                :class="
                  activePreset === p.key && !whiteModel
                    ? 'bg-champagne-400 text-ocean-950'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                "
                @click="handlePreset(p.key)"
              >
                <BaseIcon :name="p.icon" :size="15" />
                <span class="hidden sm:inline">{{ p.label }}</span>
              </button>
            </div>
            <div class="flex shrink-0 items-center gap-0.5 rounded-xl bg-ocean-950/85 p-1 shadow-lg backdrop-blur-md sm:gap-1 sm:rounded-2xl sm:p-1.5">
              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-lg transition-all sm:h-10 sm:w-10 sm:rounded-xl"
                :class="whiteModel ? 'bg-champagne-400 text-ocean-950' : 'text-white/80 hover:bg-white/10 hover:text-white'"
                :title="whiteModel ? '恢复实景材质' : '白模结构模式（查看建模几何）'"
                :aria-label="whiteModel ? '恢复实景材质' : '白模结构模式'"
                @click="toggleWhiteModel"
              >
                <BaseIcon :name="whiteModel ? 'palette' : 'grid'" :size="17" />
              </button>
              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-lg transition-all sm:h-10 sm:w-10 sm:rounded-xl"
                :class="showDimensions ? 'bg-champagne-400 text-ocean-950' : 'text-white/80 hover:bg-white/10 hover:text-white'"
                title="尺寸标注"
                aria-label="尺寸标注"
                @click="showDimensions = !showDimensions"
              >
                <BaseIcon name="ruler" :size="17" />
              </button>
              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-lg transition-all sm:h-10 sm:w-10 sm:rounded-xl"
                :class="showHotspots ? 'bg-white/20 text-champagne-300' : 'text-white/50 hover:bg-white/10'"
                title="显示 / 隐藏讲解热点"
                aria-label="显示或隐藏讲解热点"
                @click="showHotspots = !showHotspots"
              >
                <BaseIcon name="map-pin" :size="17" />
              </button>
              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-lg transition-all sm:h-10 sm:w-10 sm:rounded-xl"
                :class="autoRotateRef ? 'bg-champagne-400 text-ocean-950' : 'text-white/80 hover:bg-white/10 hover:text-white'"
                title="自动环绕展示"
                aria-label="自动环绕展示"
                @click="autoRotateRef = !autoRotateRef"
              >
                <BaseIcon name="rotate" :size="17" />
              </button>
            </div>
          </div>

          <!-- 左下角二维户型图联动（共用米制坐标） -->
          <div class="hidden rounded-2xl border border-white/15 bg-white/95 p-3 shadow-xl backdrop-blur-md sm:block sm:absolute sm:bottom-24 sm:left-4 sm:w-[196px]">
            <div class="mb-1.5 flex items-center justify-between text-[10px] font-semibold tracking-wider text-ocean-900">
              <span>平面户型联动</span>
              <span class="font-sans font-normal text-slate-500">顶视 ↑</span>
            </div>
            <svg :viewBox="planBounds.viewBox" class="h-auto w-full overflow-visible" role="img" aria-label="二维户型图">
              <!-- 露台/庭院轮廓 -->
              <rect
                v-if="planBounds.td > 0"
                :x="-planBounds.W / 2"
                :y="-planBounds.D / 2 - planBounds.td"
                :width="planBounds.W"
                :height="planBounds.td"
                rx="0.15"
                class="fill-champagne-200/45 stroke-champagne-600/50"
                stroke-dasharray="0.22 0.18"
                stroke-width="0.06"
              />
              <!-- 室内地面与外墙 -->
              <rect
                :x="-planBounds.W / 2"
                :y="-planBounds.D / 2"
                :width="planBounds.W"
                :height="planBounds.D"
                fill="#faf9f6"
                stroke="#0b2b3e"
                stroke-width="0.12"
              />
              <!-- 景观面玻璃线 -->
              <line
                :x1="-planBounds.W / 2 + 0.4"
                :x2="planBounds.W / 2 - 0.4"
                :y1="-planBounds.D / 2"
                :y2="-planBounds.D / 2"
                stroke="#38bdf8"
                stroke-width="0.18"
              />
              <!-- 家具平面 footprint -->
              <rect
                v-for="(s, idx) in currentRoom.floorPlan"
                :key="idx"
                :x="s.x - s.w / 2"
                :y="s.z - s.d / 2"
                :width="s.w"
                :height="s.d"
                rx="0.12"
                stroke-width="0.055"
                :class="shapeClass(s.kind)"
              />
              <!-- 热点编号点 -->
              <g
                v-for="h in hotspotAnchors"
                :key="h.id"
                class="cursor-pointer"
                @click="focusHotspotFromList(h.id)"
              >
                <circle
                  :cx="h.x"
                  :cy="h.z"
                  :r="activeHotspotId === h.id ? 0.55 : 0.44"
                  :fill="activeHotspotId === h.id ? '#c5a35e' : '#0c4a6e'"
                  stroke="#ffffff"
                  stroke-width="0.1"
                />
              </g>
            </svg>
            <div class="mt-1 flex items-center justify-between text-[10px] text-slate-500">
              <span class="truncate text-sky-700">蓝线：{{ viewLabelForWindow }}</span>
              <span class="shrink-0">点击圆点聚焦</span>
            </div>
          </div>

          <!-- 底部时段光影切换 -->
          <div class="absolute bottom-3 left-1/2 flex w-max max-w-[calc(100%-16px)] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-full border border-white/15 bg-ocean-950/85 p-1.5 shadow-xl backdrop-blur-md no-scrollbar sm:bottom-4 sm:gap-2 sm:px-2">
            <button
              v-for="t in timeOptions"
              :key="t.key"
              type="button"
              class="flex min-h-[42px] shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-all sm:min-h-[44px] sm:gap-1.5 sm:px-4"
              :class="
                timeOfDay === t.key
                  ? 'bg-champagne-400 text-ocean-950 shadow-gold'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              "
              @click="timeOfDay = t.key"
            >
              <BaseIcon :name="t.icon" :size="16" />
              <span>{{ t.label }}</span>
              <span class="hidden text-[10px] opacity-75 sm:inline">{{ t.time }}</span>
            </button>
          </div>
        </div>

        <!-- 右侧讲解与预订面板 -->
        <aside class="flex min-h-0 flex-1 flex-col overflow-y-auto bg-sand-50 lg:w-[360px] lg:flex-none xl:w-[390px]">
          <div class="p-5 pb-4">
            <div class="flex items-baseline justify-between gap-2">
              <div>
                <h3 class="font-serif text-2xl font-semibold text-ocean-900">{{ currentRoom.name }}</h3>
                <p class="mt-0.5 text-xs text-slate-500">{{ currentRoom.subtitle }}</p>
              </div>
              <div class="text-right">
                <div class="font-serif text-xl font-bold text-ocean-800">¥{{ formatMoney(currentRoom.price) }}</div>
                <div class="text-[11px] text-slate-500">起 / 晚</div>
              </div>
            </div>

            <div class="mt-4 grid grid-cols-2 gap-2.5">
              <div class="rounded-xl border border-sand-200 bg-white p-3">
                <p class="text-[11px] text-slate-500">室内尺度</p>
                <p class="mt-0.5 text-sm font-semibold text-ocean-900">
                  {{ currentRoom.dimensions.width.toFixed(1) }} × {{ currentRoom.dimensions.depth.toFixed(1) }} m
                </p>
              </div>
              <div class="rounded-xl border border-sand-200 bg-white p-3">
                <p class="text-[11px] text-slate-500">层高 / 楼层</p>
                <p class="mt-0.5 text-sm font-semibold text-ocean-900">{{ currentRoom.dimensions.height.toFixed(1) }}m · {{ currentRoom.floor }}</p>
              </div>
              <div class="rounded-xl border border-sand-200 bg-white p-3">
                <p class="text-[11px] text-slate-500">床型配置</p>
                <p class="mt-0.5 text-sm font-semibold text-ocean-900">{{ currentRoom.bed }}</p>
              </div>
              <div class="rounded-xl border border-sand-200 bg-white p-3">
                <p class="text-[11px] text-slate-500">朝向景观</p>
                <p class="mt-0.5 truncate text-sm font-semibold text-ocean-900">{{ currentRoom.viewLabel }}</p>
              </div>
            </div>
          </div>

          <div class="px-5 pb-4">
            <div class="mb-3 flex items-center justify-between">
              <h4 class="font-serif text-base font-semibold text-ocean-900">空间亮点导览</h4>
              <span class="text-[11px] text-slate-500">点击卡片镜头自动对焦</span>
            </div>
            <div class="space-y-2">
              <button
                v-for="(h, index) in currentRoom.hotspots"
                :id="`tour-hotspot-item-${h.id}`"
                :key="h.id"
                type="button"
                class="w-full rounded-2xl border p-3.5 text-left transition-all"
                :class="
                  activeHotspotId === h.id
                    ? 'border-champagne-400 bg-white shadow-soft'
                    : 'border-sand-200 bg-white/60 hover:border-sand-300 hover:bg-white'
                "
                @click="focusHotspotFromList(h.id)"
              >
                <div class="flex items-start gap-3">
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    :class="activeHotspotId === h.id ? 'bg-ocean-900 text-champagne-300' : 'bg-sand-200 text-ocean-900'"
                  >
                    {{ String(index + 1).padStart(2, '0') }}
                  </span>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-serif text-[15px] font-semibold text-ocean-900">{{ h.title }}</span>
                      <span class="shrink-0 rounded-full bg-champagne-200/55 px-2 py-0.5 text-[10px] text-champagne-700">{{ h.tag }}</span>
                    </div>
                    <p class="mt-1 text-xs font-medium text-ocean-700/85">{{ h.stat }}</p>
                    <p v-if="activeHotspotId === h.id" class="mt-2 text-xs leading-relaxed text-slate-600">
                      {{ h.description }}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <!-- 底部固定转化 CTA -->
          <div class="sticky bottom-0 mt-auto space-y-2.5 border-t border-sand-200 bg-white p-4 shadow-[0_-8px_24px_rgba(11,43,62,0.06)]">
            <button type="button" class="btn-gold w-full" @click="emit('book-room', currentRoom.id)">
              预订此房型 · ¥{{ formatMoney(currentRoom.price) }}/晚
              <BaseIcon name="arrow-right" :size="17" />
            </button>
            <div class="grid grid-cols-2 gap-2.5">
              <button type="button" class="btn-outline min-h-[44px] px-3 text-xs" @click="downloadPostcard">
                <BaseIcon name="camera" :size="16" />
                {{ isCapturing ? '生成中…' : '保存视角明信片' }}
              </button>
              <button type="button" class="btn-outline min-h-[44px] px-3 text-xs" @click="emit('open-detail', currentRoom.id)">
                <BaseIcon name="eye" :size="16" />
                查看实景详情
              </button>
            </div>
            <p class="text-center text-[11px] text-slate-400">
              {{ activeHotspotId && activeHotspot ? `当前讲解：${activeHotspot.title}` : '点击模型编号或右侧卡片，镜头自动对焦设施' }}
            </p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
