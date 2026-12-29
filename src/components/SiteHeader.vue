<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { navItems } from '@/data/hotel'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const booking = useBookingStore()
const ui = useUiStore()

const scrolled = ref(false)
const activeId = ref('hero')
const menuOpen = ref(false)
const progress = ref(0)

let ticking = false
const updateOnScroll = () => {
  const y = window.scrollY
  scrolled.value = y > 48
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  progress.value = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0

  let current = 'hero'
  for (const item of navItems) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top <= 120) {
      current = item.id
    }
  }
  activeId.value = current
  ticking = false
}

const onScroll = () => {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(updateOnScroll)
  }
}

onMounted(() => {
  updateOnScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.body.style.overflow = ''
})

watch(menuOpen, (open) => {
  document.body.style.overflow = open || ui.activeModal ? 'hidden' : ''
})

const goAnchor = (href: string) => {
  menuOpen.value = false
  const id = href.replace('#', '')
  const el = document.getElementById(id)
  if (el) {
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
  }
}

const openFeaturedTour = () => {
  menuOpen.value = false
  ui.openTour(booking.draft.roomId)
}

const bookNow = () => {
  menuOpen.value = false
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-all duration-300"
    :class="
      scrolled || menuOpen
        ? 'glass-nav border-b border-ocean-900/10 shadow-[0_8px_30px_rgba(11,43,62,0.07)]'
        : 'bg-transparent'
    "
  >
    <div class="shell flex h-[74px] items-center justify-between gap-4">
      <!-- 品牌 Logo（对应第 1 栏首屏） -->
      <a href="#hero" class="group flex shrink-0 items-center gap-3" aria-label="返回星澜港湾首页首屏">
        <span
          class="flex h-11 w-11 items-center justify-center rounded-xl transition-colors"
          :class="scrolled || menuOpen ? 'bg-ocean-900 text-champagne-300' : 'bg-white/15 text-champagne-300 backdrop-blur-md'"
        >
          <BaseIcon name="wave" :size="24" :stroke-width="1.8" />
        </span>
        <span class="leading-tight">
          <span
            class="block font-serif text-lg font-semibold tracking-wider sm:text-xl"
            :class="scrolled || menuOpen ? 'text-ocean-900' : 'text-white'"
          >星澜港湾酒店</span>
          <span
            class="block text-[9px] font-medium tracking-[0.26em]"
            :class="scrolled || menuOpen ? 'text-ocean-700/75' : 'text-white/70'"
          >STARLAN HARBOR</span>
        </span>
      </a>

      <!-- 桌面导航（对应栏目锚点） -->
      <nav class="hidden items-center gap-0.5 xl:flex" aria-label="主导航">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="item.href"
          class="relative rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors"
          :class="
            scrolled
              ? activeId === item.id
                ? 'text-ocean-900'
                : 'text-slate-600 hover:text-ocean-900'
              : activeId === item.id
                ? 'text-white'
                : 'text-white/80 hover:text-white'
          "
        >
          {{ item.label }}
          <span
            v-if="activeId === item.id"
            class="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-champagne-500"
          />
        </a>
      </nav>

      <!-- 右侧 CTA -->
      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="hidden min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium transition-all md:inline-flex"
          :class="
            scrolled
              ? 'border-ocean-900/20 text-ocean-900 hover:border-ocean-900 hover:bg-ocean-900 hover:text-white'
              : 'border-white/35 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
          "
          @click="openFeaturedTour"
        >
          <BaseIcon name="cube" :size="16" />
          3D 看房
        </button>
        <button
          type="button"
          class="inline-flex min-h-[42px] items-center justify-center rounded-full bg-champagne-400 px-4 text-[13px] font-semibold text-ocean-950 transition-all hover:bg-champagne-300 sm:px-5"
          @click="bookNow"
        >
          立即预订
        </button>
        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-full border transition-colors xl:hidden"
          :class="
            scrolled || menuOpen
              ? 'border-ocean-900/15 text-ocean-900 hover:bg-ocean-900/5'
              : 'border-white/30 text-white hover:bg-white/10'
          "
          :aria-expanded="menuOpen"
          aria-label="打开全部栏目菜单"
          @click="menuOpen = !menuOpen"
        >
          <BaseIcon :name="menuOpen ? 'close' : 'menu'" :size="20" />
        </button>
      </div>
    </div>
    <!-- 顶部阅读进度线 -->
    <div
      class="h-[2px] origin-left bg-gradient-to-r from-ocean-800 via-champagne-500 to-champagne-300 transition-transform duration-150"
      :style="{ transform: `scaleX(${progress / 100})` }"
      aria-hidden="true"
    />

    <!-- 折叠菜单面板（含 12 栏完整索引） -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-3"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0 -translate-y-3"
    >
      <div v-if="menuOpen" class="border-t border-sand-200 bg-sand-50 shadow-2xl xl:hidden">
        <div class="shell grid max-h-[calc(100vh-80px)] grid-cols-2 gap-2 overflow-y-auto py-5 sm:grid-cols-3 md:grid-cols-4">
          <a
            href="#hero"
            class="flex items-center gap-2.5 rounded-xl border border-sand-200 bg-white px-3.5 py-3 text-sm font-medium text-ocean-900 hover:border-champagne-400"
            @click.prevent="goAnchor('#hero')"
          >
            <span class="font-display text-xs font-semibold text-champagne-600">01</span>
            首屏印象
          </a>
          <a
            v-for="(item, index) in navItems"
            :key="item.id"
            :href="item.href"
            class="flex items-center gap-2.5 rounded-xl border bg-white px-3.5 py-3 text-sm font-medium transition-colors"
            :class="
              activeId === item.id
                ? 'border-champagne-400 text-ocean-900 ring-2 ring-champagne-400/20'
                : 'border-sand-200 text-ocean-900 hover:border-champagne-400'
            "
            @click.prevent="goAnchor(item.href)"
          >
            <span class="font-display text-xs font-semibold text-champagne-600">{{ String(index + 2).padStart(2, '0') }}</span>
            {{ item.label }}
          </a>
        </div>
        <div class="shell flex flex-wrap items-center justify-between gap-3 border-t border-sand-200 pb-5 pt-4">
          <div class="text-xs text-slate-500">课程设计作品 · 模拟海滨度假品牌官网</div>
          <button type="button" class="btn-ocean !min-h-[42px] px-5 py-2 text-xs" @click="openFeaturedTour">
            <BaseIcon name="cube" :size="16" />
            体验 3D 云看房
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>
