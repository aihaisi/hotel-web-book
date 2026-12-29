<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { reviews } from '@/data/hotel'
import BaseIcon from './BaseIcon.vue'

const perView = ref(3)
const page = ref(0)
const paused = ref(false)

const updatePerView = () => {
  const w = window.innerWidth
  perView.value = w < 768 ? 1 : w < 1100 ? 2 : 3
  if (page.value > maxPage.value) page.value = maxPage.value
}

const totalPages = computed(() => Math.ceil(reviews.length / perView.value))
const maxPage = computed(() => Math.max(0, totalPages.value - 1))
const pages = computed(() => Array.from({ length: totalPages.value }, (_, i) => i))

let timer: number | undefined
onMounted(() => {
  updatePerView()
  window.addEventListener('resize', updatePerView)
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = window.setInterval(() => {
      if (!paused.value) {
        page.value = page.value >= maxPage.value ? 0 : page.value + 1
      }
    }, 5500)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updatePerView)
  if (timer) window.clearInterval(timer)
})

const prev = () => {
  page.value = page.value === 0 ? maxPage.value : page.value - 1
}
const next = () => {
  page.value = page.value >= maxPage.value ? 0 : page.value + 1
}

const breakdown = [
  { label: '海景与景观', score: 4.9, width: 98 },
  { label: '客房与睡眠', score: 4.9, width: 98 },
  { label: '餐饮与风味', score: 4.8, width: 96 },
  { label: '礼宾与服务', score: 4.9, width: 98 },
]
</script>

<template>
  <section id="reviews" class="bg-white py-20 sm:py-28">
    <div class="shell">
      <div class="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
        <!-- 评分总览 -->
        <div v-reveal class="lg:col-span-4">
          <span class="eyebrow">Guest Stories · 住客口碑</span>
          <h2 class="section-title">倾听旅者的声音</h2>
          <p class="section-subtitle">每一次真实的停留与反馈，都是星澜不断打磨服务的起点。</p>

          <div class="mt-7 flex items-end gap-4 rounded-3xl bg-sand-50 p-6 ring-1 ring-sand-200">
            <div class="font-display text-6xl font-semibold leading-none text-ocean-900">4.9</div>
            <div class="pb-1">
              <div class="flex gap-0.5 text-champagne-500" aria-label="五星好评">
                <BaseIcon v-for="i in 5" :key="i" name="star" :size="16" />
              </div>
              <p class="mt-1.5 text-xs text-slate-500">基于 2,580 份模拟住客调研</p>
            </div>
          </div>

          <div class="mt-5 space-y-3">
            <div v-for="b in breakdown" :key="b.label" class="text-xs">
              <div class="mb-1 flex justify-between text-slate-600">
                <span>{{ b.label }}</span>
                <span class="font-semibold text-ocean-900">{{ b.score }}</span>
              </div>
              <div class="h-1.5 overflow-hidden rounded-full bg-sand-200">
                <div class="h-full rounded-full bg-ocean-800" :style="{ width: `${b.width}%` }" />
              </div>
            </div>
          </div>
        </div>

        <!-- 轮播区 -->
        <div
          v-reveal="100"
          class="lg:col-span-8"
          @mouseenter="paused = true"
          @mouseleave="paused = false"
          @focusin="paused = true"
          @focusout="paused = false"
        >
          <div class="overflow-hidden" aria-roledescription="carousel" aria-label="住客评价轮播">
            <div
              class="flex transition-transform duration-500 ease-out"
              :style="{ transform: `translateX(-${page * 100}%)` }"
            >
              <div
                v-for="(r, idx) in reviews"
                :key="r.name"
                class="shrink-0 px-2.5"
                :style="{ width: `${100 / perView}%` }"
                :aria-hidden="Math.floor(idx / perView) !== page"
              >
                <article class="flex h-full flex-col rounded-3xl border border-sand-200 bg-sand-50 p-6 sm:p-7">
                  <div class="flex items-center justify-between">
                    <div class="flex gap-0.5 text-champagne-500">
                      <BaseIcon v-for="s in r.rating" :key="s" name="star" :size="14" />
                    </div>
                    <span class="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-ocean-700 ring-1 ring-sand-200">{{ r.metric }}</span>
                  </div>
                  <p class="mt-5 text-sm leading-7 text-slate-700">“{{ r.content }}”</p>
                  <div class="mt-6 flex items-center gap-3.5 border-t border-sand-200 pt-5">
                    <div class="flex h-11 w-11 items-center justify-center rounded-full bg-ocean-900 font-serif text-sm font-semibold text-champagne-300">
                      {{ r.name.slice(0, 1) }}
                    </div>
                    <div>
                      <h4 class="font-serif text-base font-semibold text-ocean-900">{{ r.name }}</h4>
                      <p class="text-[11px] text-slate-500">{{ r.type }} · {{ r.date }}</p>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-between px-2.5">
            <div class="flex items-center gap-2">
              <button
                v-for="p in pages"
                :key="p"
                type="button"
                class="h-2.5 rounded-full transition-all"
                :class="page === p ? 'w-8 bg-ocean-900' : 'w-2.5 bg-sand-300 hover:bg-champagne-500'"
                :aria-label="`查看第 ${p + 1} 页评价`"
                @click="page = p"
              />
            </div>
            <div class="flex gap-2.5">
              <button
                type="button"
                class="flex h-11 w-11 items-center justify-center rounded-full border border-sand-200 bg-white text-ocean-900 transition-colors hover:bg-ocean-900 hover:text-white"
                aria-label="上一组评价"
                @click="prev"
              >
                <BaseIcon name="chevron-left" :size="18" />
              </button>
              <button
                type="button"
                class="flex h-11 w-11 items-center justify-center rounded-full border border-sand-200 bg-white text-ocean-900 transition-colors hover:bg-ocean-900 hover:text-white"
                aria-label="下一组评价"
                @click="next"
              >
                <BaseIcon name="chevron-right" :size="18" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
