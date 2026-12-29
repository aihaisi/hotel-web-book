<script setup lang="ts">
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()
const booking = useBookingStore()
const currentYear = new Date().getFullYear()

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const quickLinks = [
  { label: '客房套系', href: '#rooms' },
  { label: '3D 云看房', action: () => ui.openTour(booking.draft.roomId) },
  { label: '餐饮服务', href: '#dining' },
  { label: '水疗养生', href: '#spa' },
  { label: '会议宴会', href: '#events' },
  { label: '常见问题', href: '#faq' },
]

const socials = [
  { name: '微信公众号', short: '微信', handle: '星澜港湾酒店 StarlanHarbor' },
  { name: '官方微博', short: '微博', handle: '@星澜港湾酒店' },
  { name: '官方小红书', short: '小红书', handle: '星澜港湾度假酒店' },
]
</script>

<template>
  <footer id="footer" class="bg-ocean-950 pt-16 text-white sm:pt-20">
    <div class="shell">
      <div class="grid grid-cols-1 gap-10 pb-12 md:grid-cols-2 lg:grid-cols-12">
        <!-- 品牌 -->
        <div class="lg:col-span-4">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-champagne-400 text-ocean-950">
              <BaseIcon name="wave" :size="24" />
            </span>
            <div>
              <h3 class="font-serif text-xl font-semibold">星澜港湾酒店</h3>
              <p class="text-[10px] tracking-[0.26em] text-white/55">STARLAN HARBOR HOTEL</p>
            </div>
          </div>
          <p class="mt-5 max-w-sm text-xs leading-6 text-white/60 sm:text-sm">
            五星级海滨度假地 · 以海天为幕的极致居停体验。将沉浸的海滨氛围、克制的人文调性与高效的预订体验融为一体。
          </p>
          <div class="mt-6 flex flex-wrap gap-2">
            <button
              v-for="s in socials"
              :key="s.name"
              type="button"
              class="min-h-[40px] rounded-full border border-white/15 px-3.5 text-xs text-white/70 transition-colors hover:border-champagne-400/60 hover:text-champagne-200"
              :title="s.name"
              @click="ui.pushToast(`${s.name}（演示账号）：${s.handle}`)"
            >
              {{ s.short }}
            </button>
          </div>
        </div>

        <!-- 导航 -->
        <div class="lg:col-span-3">
          <h4 class="text-sm font-semibold tracking-wider text-white">快速导航</h4>
          <ul class="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm lg:grid-cols-1">
            <li v-for="item in quickLinks" :key="item.label">
              <a
                v-if="item.href"
                :href="item.href"
                class="text-white/60 transition-colors hover:text-champagne-300"
              >
                {{ item.label }}
              </a>
              <button
                v-else
                type="button"
                class="text-left text-champagne-300/90 transition-colors hover:text-champagne-200"
                @click="item.action?.()"
              >
                {{ item.label }}
              </button>
            </li>
          </ul>
        </div>

        <!-- 联系 -->
        <div class="lg:col-span-3">
          <h4 class="text-sm font-semibold tracking-wider text-white">联系我们</h4>
          <ul class="mt-4 space-y-3 text-sm text-white/65">
            <li class="flex items-start gap-2.5">
              <BaseIcon name="map-pin" :size="16" class="mt-0.5 text-champagne-300" />
              <span>星澜市海湾区星澜大道 188 号</span>
            </li>
            <li class="flex items-center gap-2.5">
              <BaseIcon name="phone" :size="16" class="text-champagne-300" />
              <a href="tel:+864001888999" class="hover:text-white">400-1888-999</a>
            </li>
            <li class="flex items-center gap-2.5">
              <BaseIcon name="mail" :size="16" class="text-champagne-300" />
              <a href="mailto:concierge@starlanharbor.example" class="break-all hover:text-white">concierge@starlanharbor.example</a>
            </li>
          </ul>
        </div>

        <!-- 礼宾 -->
        <div class="lg:col-span-2">
          <h4 class="text-sm font-semibold tracking-wider text-white">专属礼宾</h4>
          <p class="mt-4 text-xs leading-6 text-white/60">24 小时在线响应入住与出行需求</p>
          <a href="tel:+864001888999" class="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-white/10 px-4 text-xs font-medium text-champagne-200 transition-colors hover:bg-white/20">
            致电礼宾部
          </a>
        </div>
      </div>

      <div class="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-7 text-xs text-white/45 sm:flex-row sm:items-center">
        <div class="space-y-1">
          <p>© {{ currentYear }} 星澜港湾酒店 STARLAN HARBOR HOTEL. All rights reserved.</p>
          <p>课程设计演示作品 · 品牌、房型数据与评价均为虚构模拟 · 实景图来自 Unsplash，3D 模型为本项目实时程序化构建</p>
        </div>
        <button
          type="button"
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-champagne-400 hover:text-champagne-300"
          aria-label="返回顶部"
          title="返回顶部"
          @click="scrollToTop"
        >
          <BaseIcon name="arrow-up" :size="18" />
        </button>
      </div>
    </div>
  </footer>
</template>
