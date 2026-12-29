<script setup lang="ts">
import { restaurants } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()
</script>

<template>
  <section id="dining" class="bg-ocean-950 py-20 text-white sm:py-28">
    <div class="shell">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end" v-reveal>
        <div class="max-w-xl">
          <span class="eyebrow eyebrow-light">Culinary Journey · 海岸风味</span>
          <h2 class="section-title !text-white">来自海岸的味蕾邀约</h2>
        </div>
        <p class="max-w-md text-sm leading-7 text-white/65">
          从澜湾第一缕晨光里的早餐，到法餐厅烛光摇曳的晚餐，再到 28 层高空的一杯特调，三处空间串联整日风味。
        </p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
        <article
          v-for="(r, index) in restaurants"
          :key="r.name"
          v-reveal="index * 100"
          class="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-champagne-400/40 hover:bg-white/[0.07]"
        >
          <div class="relative h-72 overflow-hidden">
            <img
              :src="r.image"
              :alt="r.name"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-ocean-950 via-ocean-950/20 to-transparent" />
            <span class="absolute left-5 top-5 rounded-full bg-ocean-950/70 px-3 py-1 text-[11px] font-medium tracking-wider text-champagne-200 backdrop-blur-md">
              {{ r.floor }}
            </span>
            <div class="absolute bottom-4 left-6 right-6">
              <p class="text-[10px] tracking-[0.28em] text-champagne-300">{{ r.enName }}</p>
              <h3 class="mt-1 font-serif text-2xl font-semibold">{{ r.name }}</h3>
            </div>
          </div>

          <div class="flex flex-1 flex-col p-6">
            <p class="text-sm leading-6 text-white/70">{{ r.description }}</p>

            <div class="mt-4 rounded-xl border border-champagne-400/15 bg-champagne-400/5 px-3.5 py-2.5 text-xs text-champagne-200/90">
              {{ r.signature }}
            </div>

            <div class="mt-4 flex flex-wrap gap-1.5">
              <span v-for="t in r.tags" :key="t" class="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-white/65">{{ t }}</span>
            </div>

            <div class="mt-auto pt-6">
              <div class="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/60">
                <span class="flex items-center gap-1.5"><BaseIcon name="clock" :size="14" class="text-champagne-300" />{{ r.hours }}</span>
              </div>
              <div class="mt-4 flex items-center justify-between gap-3">
                <span class="text-sm font-medium text-champagne-300">{{ r.priceLabel }}</span>
                <button type="button" class="btn-ghost-light !min-h-[42px] px-4 py-2 text-xs" @click="ui.openConcierge(r.name, 'dining')">
                  预约席位
                  <BaseIcon name="arrow-right" :size="14" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
