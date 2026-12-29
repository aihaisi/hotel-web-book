<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { rooms } from '@/data/hotel'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import type { RoomId } from '@/types/hotel'
import { addDaysISO, todayISO } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const booking = useBookingStore()
const ui = useUiStore()

const slides = [
  {
    src: '/images/gallery-pool.webp',
    label: '暮色港湾',
    caption: '海湾暮色与暖灯倒映',
  },
  {
    src: '/images/hero-alt.webp',
    label: '航拍海湾',
    caption: '高空俯瞰碧蓝海岸线',
  },
]
const activeSlide = ref(0)
let slideTimer: number | undefined

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) {
    slideTimer = window.setInterval(() => {
      activeSlide.value = (activeSlide.value + 1) % slides.length
    }, 8000)
  }
})

onBeforeUnmount(() => {
  if (slideTimer) window.clearInterval(slideTimer)
})

const minCheckIn = todayISO()
const checkIn = ref(addDaysISO(minCheckIn, 7))
const checkOut = ref(addDaysISO(minCheckIn, 9))
const roomId = ref<RoomId | ''>('')
const guests = ref(2)
const dateError = ref('')

const onCheckInChange = () => {
  if (checkIn.value && (!checkOut.value || checkOut.value <= checkIn.value)) {
    checkOut.value = addDaysISO(checkIn.value, 1)
  }
  dateError.value = ''
}

const submitQuickSearch = () => {
  if (!checkIn.value || !checkOut.value) {
    dateError.value = '请选择完整的入住与退房日期'
    return
  }
  if (checkIn.value < todayISO()) {
    dateError.value = '入住日期不能早于今天'
    return
  }
  if (checkOut.value <= checkIn.value) {
    dateError.value = '退房日期需晚于入住日期'
    return
  }
  dateError.value = ''
  booking.quickSearch({
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    roomId: roomId.value || undefined,
    guests: guests.value,
  })
  ui.pushToast('已同步入住日期与人数至下方预订表单', 'gold')
}

const open3DTour = () => {
  ui.openTour(roomId.value || 'ocean-suite')
}
</script>

<template>
  <section id="hero" class="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-ocean-950 text-white">
    <!-- 背景幻灯 -->
    <div class="absolute inset-0">
      <div
        v-for="(slide, index) in slides"
        :key="slide.src"
        class="absolute inset-0 transition-opacity duration-1000 ease-in-out"
        :class="activeSlide === index ? 'opacity-100' : 'opacity-0'"
      >
        <img
          :src="slide.src"
          :alt="slide.label"
          class="h-full w-full object-cover"
          :class="activeSlide === index ? 'animate-ken-burns' : ''"
          fetchpriority="high"
        />
      </div>
      <div class="absolute inset-0 bg-gradient-to-b from-ocean-950/65 via-ocean-950/30 to-ocean-950/90" />
      <div class="absolute inset-0 bg-gradient-to-r from-ocean-950/55 via-transparent to-transparent" />
    </div>

    <!-- 主内容 -->
    <div class="shell relative z-10 flex flex-1 flex-col justify-center pb-6 pt-28 sm:pt-32 lg:pt-32">
      <div class="max-w-3xl">
        <div class="inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-champagne-200 backdrop-blur-md sm:gap-2.5 sm:px-4 sm:text-[11px] sm:tracking-[0.2em]">
          <span class="h-1.5 w-1.5 rounded-full bg-champagne-300" />
          STARLAN HARBOR HOTEL · 五星级海滨度假地
        </div>

        <h1 class="mt-7 font-serif text-[42px] font-semibold leading-[1.18] tracking-wide text-white sm:text-6xl lg:text-[72px]">
          与海为邻，<br class="sm:hidden" />枕浪而眠
        </h1>
        <p class="mt-5 max-w-xl font-serif text-lg leading-relaxed text-white/90 sm:text-xl">
          星澜港湾酒店 · 在绵延 2.8 公里的私享海岸线上，<br class="hidden sm:block" />
          安放从第一缕晨光照进房间开始的松弛时光。
        </p>

        <div class="mt-9 flex flex-wrap items-center gap-3.5">
          <button type="button" class="btn-gold px-7" @click="submitQuickSearch">
            预订海湾之旅
            <BaseIcon name="arrow-right" :size="17" />
          </button>
          <button type="button" class="btn-ghost-light group px-7" @click="open3DTour">
            <BaseIcon name="cube" :size="19" class="text-champagne-300 transition-transform group-hover:rotate-12" />
            3D 云看房
            <span class="rounded-full bg-champagne-400/20 px-2 py-0.5 text-[10px] font-semibold text-champagne-200">特色体验</span>
          </button>
          <a href="#rooms" class="inline-flex min-h-[46px] items-center gap-1.5 px-2 text-sm text-white/80 transition-colors hover:text-white">
            探索客房套系
            <BaseIcon name="chevron-down" :size="16" />
          </a>
        </div>

        <!-- 品牌指标 -->
        <div class="mt-10 grid max-w-2xl grid-cols-2 gap-5 rounded-2xl border border-white/10 bg-ocean-950/45 p-5 backdrop-blur-md sm:grid-cols-4">
          <div>
            <div class="font-display text-3xl font-semibold text-white">4.9<span class="text-base text-champagne-300"> / 5</span></div>
            <div class="mt-0.5 text-xs text-white/65">住客综合评分</div>
          </div>
          <div>
            <div class="font-display text-3xl font-semibold text-white">280<span class="text-base text-champagne-300">°</span></div>
            <div class="mt-0.5 text-xs text-white/65">环幕海湾视野</div>
          </div>
          <div>
            <div class="font-display text-3xl font-semibold text-white">186<span class="text-base text-champagne-300"> 间</span></div>
            <div class="mt-0.5 text-xs text-white/65">海景客房与独栋</div>
          </div>
          <div>
            <div class="font-display text-3xl font-semibold text-white">24<span class="text-base text-champagne-300"> h</span></div>
            <div class="mt-0.5 text-xs text-white/65">专属礼宾服务</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧幻灯切换 -->
    <div class="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex">
      <button
        v-for="(slide, index) in slides"
        :key="slide.label"
        type="button"
        class="group flex items-center gap-3 text-xs tracking-widest"
        :class="activeSlide === index ? 'text-white' : 'text-white/45 hover:text-white/80'"
        @click="activeSlide = index"
      >
        <span>{{ slide.label }}</span>
        <span
          class="block h-px transition-all duration-300"
          :class="activeSlide === index ? 'w-10 bg-champagne-300' : 'w-5 bg-white/40'"
        />
      </button>
    </div>

    <!-- 首屏悬浮快捷查询条（呼应差异化：预订转化前置） -->
    <div class="relative z-20 pb-6 pt-2">
      <div class="shell">
        <form
          class="rounded-2xl border border-white/40 bg-white/95 p-3.5 text-slate-800 shadow-2xl backdrop-blur-xl sm:p-4"
          aria-label="快捷房价查询"
          @submit.prevent="submitQuickSearch"
        >
          <div class="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_1fr_1.35fr_0.9fr_auto] lg:items-end">
            <div>
              <label for="hero-checkin" class="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500">入住日期</label>
              <div class="relative">
                <input
                  id="hero-checkin"
                  v-model="checkIn"
                  type="date"
                  :min="minCheckIn"
                  class="min-h-[46px] w-full rounded-xl bg-sand-100 px-3 py-2 text-sm font-medium text-ocean-900 focus:outline-none focus:ring-2 focus:ring-champagne-400"
                  @change="onCheckInChange"
                />
              </div>
            </div>
            <div>
              <label for="hero-checkout" class="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500">退房日期</label>
              <input
                id="hero-checkout"
                v-model="checkOut"
                type="date"
                :min="checkIn ? addDaysISO(checkIn, 1) : minCheckIn"
                class="min-h-[46px] w-full rounded-xl bg-sand-100 px-3 py-2 text-sm font-medium text-ocean-900 focus:outline-none focus:ring-2 focus:ring-champagne-400"
                @change="dateError = ''"
              />
            </div>
            <div>
              <label for="hero-room" class="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500">房型偏好</label>
              <select
                id="hero-room"
                v-model="roomId"
                class="min-h-[46px] w-full rounded-xl bg-sand-100 px-3 py-2 text-sm font-medium text-ocean-900 focus:outline-none focus:ring-2 focus:ring-champagne-400"
              >
                <option value="">热门房型推荐</option>
                <option v-for="r in rooms" :key="r.id" :value="r.id">{{ r.name }} · ¥{{ r.price }}/晚</option>
              </select>
            </div>
            <div>
              <label for="hero-guests" class="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500">入住人数</label>
              <select
                id="hero-guests"
                v-model.number="guests"
                class="min-h-[46px] w-full rounded-xl bg-sand-100 px-3 py-2 text-sm font-medium text-ocean-900 focus:outline-none focus:ring-2 focus:ring-champagne-400"
              >
                <option :value="1">1 位成人</option>
                <option :value="2">2 位成人</option>
                <option :value="3">3 位宾客</option>
                <option :value="4">4 位宾客</option>
              </select>
            </div>
            <button type="submit" class="btn-ocean col-span-2 lg:col-span-1 lg:min-w-[168px]">
              查询房价与房态
              <BaseIcon name="arrow-right" :size="16" />
            </button>
          </div>
          <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
            <p :class="dateError ? 'font-medium text-red-600' : ''">
              {{ dateError || '官网直订礼遇：含双人自助早餐 · 免费取消（入住前一日 18:00 前） · 会员专享 95 折' }}
            </p>
            <span class="hidden text-champagne-700 sm:inline">已通过 3D 云看房可提前查看房间格局 →</span>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
