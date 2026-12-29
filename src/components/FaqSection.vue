<script setup lang="ts">
import { ref } from 'vue'
import { faqs } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()
const openIndex = ref<number | null>(0)

const toggleFaq = (index: number) => {
  openIndex.value = openIndex.value === index ? null : index
}
</script>

<template>
  <section id="faq" class="bg-sand-50 py-20 sm:py-28">
    <div class="shell grid grid-cols-1 gap-12 lg:grid-cols-12">
      <div v-reveal class="lg:col-span-4">
        <div class="lg:sticky lg:top-28">
          <span class="eyebrow">Before You Arrive · 行前指南</span>
          <h2 class="section-title">常见问题解答</h2>
          <p class="section-subtitle">
            关于入住政策、交通接驳与 3D 云看房的高频疑问。若仍未解决，礼宾团队随时在线。
          </p>

          <div class="mt-8 rounded-3xl bg-ocean-900 p-6 text-white shadow-lift">
            <div class="flex items-center gap-3">
              <div class="flex h-11 w-11 items-center justify-center rounded-full bg-champagne-400/15 text-champagne-300">
                <BaseIcon name="phone" :size="20" />
              </div>
              <div>
                <p class="font-serif text-lg font-semibold">礼宾团队 24h 在线</p>
                <p class="text-xs text-white/60">平均响应时间 &lt; 3 分钟</p>
              </div>
            </div>
            <a href="tel:+864001888999" class="mt-5 block font-display text-3xl font-semibold tracking-wide text-champagne-300 hover:underline">
              400-1888-999
            </a>
            <button type="button" class="btn-ghost-light mt-5 w-full !min-h-[42px] py-2 text-xs" @click="ui.openTour('ocean-suite')">
              <BaseIcon name="cube" :size="16" />
              在 3D 模型里先逛一圈
            </button>
          </div>
        </div>
      </div>

      <div class="space-y-3.5 lg:col-span-8" v-reveal="80">
        <div
          v-for="(faq, index) in faqs"
          :key="faq.question"
          class="overflow-hidden rounded-2xl border bg-white transition-colors"
          :class="openIndex === index ? 'border-champagne-400/80 shadow-soft' : 'border-sand-200'"
        >
          <button
            type="button"
            class="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-sand-50/70"
            :aria-expanded="openIndex === index"
            :aria-controls="`faq-panel-${index}`"
            @click="toggleFaq(index)"
          >
            <span class="flex items-center gap-4">
              <span class="font-display text-lg font-semibold text-champagne-600">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="font-serif text-base font-semibold text-ocean-900 sm:text-lg">{{ faq.question }}</span>
            </span>
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300"
              :class="openIndex === index ? 'rotate-180 bg-ocean-900 text-white' : 'bg-sand-100 text-ocean-900'"
            >
              <BaseIcon name="chevron-down" :size="18" />
            </span>
          </button>
          <div
            :id="`faq-panel-${index}`"
            class="grid transition-all duration-300 ease-out"
            :class="openIndex === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
          >
            <div class="overflow-hidden">
              <p class="border-t border-slate-100 px-6 pb-6 pt-4 text-sm leading-7 text-slate-600 sm:pl-[68px]">
                {{ faq.answer }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
