<script setup lang="ts">
import { spaServices } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()

const facilities = [
  { icon: 'flower', label: '海景热疗桑拿' },
  { icon: 'wave', label: '28°C 室内恒温泳池' },
  { icon: 'sparkles', label: '盐晶能量休息厅' },
  { icon: 'shield', label: '独立双人理疗套房' },
]
</script>

<template>
  <section id="spa" class="bg-sand-100 py-20 sm:py-28">
    <div class="shell">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end" v-reveal>
        <div class="max-w-xl">
          <span class="eyebrow">Ocean Spa · 疗愈时光</span>
          <h2 class="section-title">沉浸式疗愈，唤醒感官</h2>
        </div>
        <p class="max-w-md text-sm leading-7 text-slate-600">
          取自深海的海盐、褐藻与矿物能量，配合东方经络手法与独立海景理疗室，让旅途的疲惫随潮水退去。
        </p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
        <article
          v-for="(s, index) in spaServices"
          :key="s.name"
          v-reveal="index * 90"
          class="group flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
        >
          <div class="relative h-56 overflow-hidden">
            <img :src="s.image" :alt="s.name" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            <span class="absolute right-4 top-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ocean-900 shadow-md">
              {{ s.duration }}
            </span>
            <span class="absolute bottom-3 left-5 text-[10px] font-medium tracking-[0.25em] text-white/85">{{ s.enName }}</span>
          </div>

          <div class="flex flex-1 flex-col p-6">
            <h3 class="font-serif text-xl font-semibold text-ocean-900">{{ s.name }}</h3>
            <p class="mt-2.5 text-sm leading-6 text-slate-600">{{ s.description }}</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <span v-for="b in s.benefits" :key="b" class="rounded-full bg-sand-100 px-3 py-1 text-[11px] text-slate-600">{{ b }}</span>
            </div>
            <div class="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
              <span class="font-serif text-lg font-semibold text-ocean-900">{{ s.price }}</span>
              <button type="button" class="btn-outline !min-h-[42px] px-4 py-2 text-xs" @click="ui.openConcierge(s.name, 'spa')">
                预约护理
                <BaseIcon name="arrow-right" :size="14" />
              </button>
            </div>
          </div>
        </article>
      </div>

      <div class="mt-10 grid grid-cols-2 gap-4 rounded-3xl border border-sand-200 bg-white/100 p-6 sm:grid-cols-4" v-reveal>
        <div v-for="f in facilities" :key="f.label" class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-champagne-200/45 text-champagne-700">
            <BaseIcon :name="f.icon" :size="20" />
          </div>
          <span class="text-xs font-medium text-ocean-900 sm:text-sm">{{ f.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
