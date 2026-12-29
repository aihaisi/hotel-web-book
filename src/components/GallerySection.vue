<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { galleryItems } from '@/data/hotel'
import BaseIcon from './BaseIcon.vue'

const categories = ['全部', '海湾风光', '建筑与庭院', '客房空间', '餐饮体验', '康养疗愈']
const activeCategory = ref('全部')

const visibleItems = computed(() =>
  activeCategory.value === '全部' ? galleryItems : galleryItems.filter((g) => g.category === activeCategory.value),
)

const lightboxIndex = ref<number | null>(null)
const touchStartX = ref<number | null>(null)

const currentItem = computed(() =>
  lightboxIndex.value === null ? null : visibleItems.value[lightboxIndex.value] ?? visibleItems.value[0],
)

const openLightbox = (index: number) => {
  lightboxIndex.value = index
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKeydown)
}

const closeLightbox = () => {
  lightboxIndex.value = null
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
}

const next = () => {
  if (lightboxIndex.value === null) return
  lightboxIndex.value = (lightboxIndex.value + 1) % visibleItems.value.length
}

const prev = () => {
  if (lightboxIndex.value === null) return
  lightboxIndex.value = (lightboxIndex.value - 1 + visibleItems.value.length) % visibleItems.value.length
}

const onKeydown = (e: KeyboardEvent) => {
  if (lightboxIndex.value === null) return
  if (e.key === 'Escape') {
    e.stopPropagation()
    closeLightbox()
  } else if (e.key === 'ArrowRight') {
    next()
  } else if (e.key === 'ArrowLeft') {
    prev()
  }
}

onBeforeUnmount(() => {
  if (lightboxIndex.value !== null) {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKeydown)
  }
})

const handleTouchEnd = (e: TouchEvent) => {
  if (touchStartX.value === null) return
  const dx = e.changedTouches[0].clientX - touchStartX.value
  if (Math.abs(dx) > 45) {
    if (dx < 0) next()
    else prev()
  }
  touchStartX.value = null
}
</script>

<template>
  <section id="gallery" class="bg-ocean-900 py-20 text-white sm:py-28">
    <div class="shell">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end" v-reveal>
        <div class="max-w-xl">
          <span class="eyebrow eyebrow-light">Gallery · 光影日记</span>
          <h2 class="section-title !text-white">光影流淌的酒店日常</h2>
        </div>
        <p class="max-w-md text-sm leading-7 text-white/65">点击任意照片进入沉浸灯箱，支持键盘左右切换与手机滑动浏览。</p>
      </div>

      <div class="mt-8 flex flex-wrap gap-2" v-reveal>
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="min-h-[40px] rounded-full px-4 text-xs font-medium transition-all"
          :class="activeCategory === cat ? 'bg-champagne-400 text-ocean-950' : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </div>

      <div class="mt-7 grid grid-cols-2 auto-rows-[150px] gap-3 sm:auto-rows-[210px] sm:gap-4 md:grid-cols-4" v-reveal>
        <figure
          v-for="(item, index) in visibleItems"
          :key="item.src"
          class="group relative cursor-pointer overflow-hidden rounded-2xl"
          :class="activeCategory === '全部' && index === 0 ? 'col-span-2 row-span-2' : ''"
          @click="openLightbox(index)"
        >
          <img
            :src="item.src"
            :alt="item.alt"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-ocean-950/80 via-ocean-950/10 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
          <figcaption class="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
            <div>
              <span class="text-[10px] tracking-wider text-champagne-300">{{ item.category }}</span>
              <p class="mt-0.5 text-xs font-medium sm:text-sm">{{ item.caption }}</p>
            </div>
            <span class="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
              <BaseIcon name="expand" :size="16" />
            </span>
          </figcaption>
        </figure>
      </div>
    </div>

    <!-- 图片灯箱（支持键盘、左右按钮、缩略图与触屏滑动） -->
    <Transition
      enter-active-class="transition duration-250 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-if="currentItem"
        class="fixed inset-0 z-[95] flex flex-col bg-ocean-950/95 text-white backdrop-blur-lg"
        role="dialog"
        aria-modal="true"
        aria-label="图片画廊灯箱"
        @click.self="closeLightbox"
        @touchstart.passive="touchStartX = $event.touches[0].clientX"
        @touchend.passive="handleTouchEnd"
      >
        <div class="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-8">
          <div class="flex items-center gap-3">
            <span class="font-display text-lg font-semibold text-champagne-300">{{ (lightboxIndex ?? 0) + 1 }}</span>
            <span class="text-xs text-white/45">/ {{ visibleItems.length }}</span>
            <span class="hidden text-xs text-white/60 sm:inline">· 键盘 ← → 切换，ESC 关闭</span>
          </div>
          <button
            type="button"
            class="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="关闭灯箱"
            @click="closeLightbox"
          >
            <BaseIcon name="close" :size="22" />
          </button>
        </div>

        <div class="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-24" @click.self="closeLightbox">
          <button
            type="button"
            class="absolute left-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-champagne-400 hover:text-ocean-950 sm:left-8"
            aria-label="上一张"
            @click="prev"
          >
            <BaseIcon name="chevron-left" :size="24" />
          </button>
          <img
            :key="currentItem.src"
            :src="currentItem.src"
            :alt="currentItem.alt"
            class="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
          />
          <button
            type="button"
            class="absolute right-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-champagne-400 hover:text-ocean-950 sm:right-8"
            aria-label="下一张"
            @click="next"
          >
            <BaseIcon name="chevron-right" :size="24" />
          </button>
        </div>

        <div class="px-5 pb-6 text-center sm:px-8">
          <p class="font-serif text-lg">{{ currentItem.caption }}</p>
          <p class="mt-1 text-xs text-champagne-300">{{ currentItem.category }} · {{ currentItem.alt }}</p>
          <div class="mx-auto mt-4 flex max-w-2xl justify-start gap-2 overflow-x-auto pb-1 no-scrollbar sm:justify-center">
            <button
              v-for="(item, index) in visibleItems"
              :key="item.src"
              type="button"
              class="h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all"
              :class="index === lightboxIndex ? 'border-champagne-400 opacity-100' : 'border-transparent opacity-45 hover:opacity-90'"
              :aria-label="`切换到：${item.alt}`"
              @click="lightboxIndex = index"
            >
              <img :src="item.src" :alt="item.alt" class="h-full w-full object-cover" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </section>
</template>
