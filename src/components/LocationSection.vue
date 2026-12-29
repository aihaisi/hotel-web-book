<script setup lang="ts">
import { ref } from 'vue'
import { transportInfo } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()

type RouteMode = 'train' | 'plane' | 'car'
const routeMode = ref<RouteMode>('train')

const address = '星澜市海湾区星澜大道 188 号'

const routeTabs: { key: RouteMode; label: string; desc: string }[] = [
  { key: 'train', label: '高铁接驳', desc: '星澜海湾站 → 免费班车 20 分钟' },
  { key: 'plane', label: '机场专车', desc: '国际机场 → 豪华轿车 45 分钟' },
  { key: 'car', label: '自驾路线', desc: '滨海快速路星澜出口 → 3 公里即达' },
]

const copyAddress = async () => {
  try {
    await navigator.clipboard.writeText(address)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = address
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  ui.pushToast('酒店地址已复制，可粘贴至地图软件导航', 'gold')
}
</script>

<template>
  <section id="location" class="bg-sand-100 py-20 sm:py-28">
    <div class="shell">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end" v-reveal>
        <div class="max-w-xl">
          <span class="eyebrow">Location & Access · 抵达指南</span>
          <h2 class="section-title">星澜海湾 · 便捷抵达</h2>
        </div>
        <p class="max-w-md text-sm leading-7 text-slate-600">
          酒店坐落于星澜海湾东岸核心位置，私享一线沙滩，同时与高铁站、机场高速保持舒适距离。
        </p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <!-- 原创海湾 SVG 地图 -->
        <div v-reveal class="overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-soft lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <span class="text-xs font-semibold text-ocean-900">海湾区位与交通示意图（原创绘制）</span>
            <span class="text-[11px] text-slate-400">示意比例尺 · 非精确测绘</span>
          </div>

          <div class="relative bg-[#dff1f7]">
            <svg viewBox="0 0 720 440" class="block h-auto w-full" role="img" aria-label="星澜港湾酒店位置交通示意图">
              <defs>
                <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#8fd3e3" />
                  <stop offset="100%" stop-color="#2f8fb0" />
                </linearGradient>
                <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#f5f1e6" />
                  <stop offset="100%" stop-color="#ebe5d6" />
                </linearGradient>
              </defs>

              <!-- 海洋与陆地海岸线 -->
              <rect width="720" height="440" fill="url(#seaGrad)" />
              <path
                d="M490 0 C470 70, 520 115, 492 175 C465 235, 505 290, 478 345 C458 388, 485 420, 472 440 L0 440 L0 0 Z"
                fill="url(#landGrad)"
              />
              <!-- 沙滩带 -->
              <path
                d="M490 0 C470 70, 520 115, 492 175 C465 235, 505 290, 478 345 C458 388, 485 420, 472 440"
                fill="none"
                stroke="#ead4a8"
                stroke-width="14"
                opacity="0.9"
              />
              <!-- 海浪装饰线 -->
              <g stroke="rgba(255,255,255,0.38)" stroke-width="2" fill="none">
                <path d="M560 80 q12 -8 24 0 t24 0" />
                <path d="M595 150 q12 -8 24 0 t24 0" />
                <path d="M555 265 q12 -8 24 0 t24 0" />
                <path d="M620 330 q12 -8 24 0 t24 0" />
              </g>
              <text x="585" y="212" fill="#ffffff" opacity="0.88" font-size="15" font-weight="600" letter-spacing="4">星澜海湾</text>
              <text x="595" y="234" fill="#ffffff" opacity="0.65" font-size="10" letter-spacing="2">STARLAN BAY</text>

              <!-- 城市绿地与街区 -->
              <rect x="60" y="45" width="105" height="62" rx="12" fill="#dfe8d2" />
              <rect x="75" y="245" width="90" height="72" rx="12" fill="#dfe8d2" />
              <g fill="#e2dccb" opacity="0.9">
                <rect x="210" y="45" width="42" height="30" rx="4" />
                <rect x="262" y="45" width="56" height="30" rx="4" />
                <rect x="210" y="86" width="62" height="26" rx="4" />
                <rect x="120" y="345" width="52" height="30" rx="4" />
                <rect x="185" y="350" width="65" height="28" rx="4" />
              </g>

              <!-- 城市道路网 -->
              <g stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round">
                <path d="M20 160 H455" />
                <path d="M20 305 H462" />
                <path d="M185 20 V425" />
                <path d="M335 20 C335 120, 360 240, 340 425" />
              </g>
              <!-- 滨海快速路 -->
              <path d="M30 385 C150 370, 260 390, 355 335 C420 298, 435 220, 448 140" fill="none" stroke="#d8c7a2" stroke-width="12" stroke-linecap="round" />
              <path d="M30 385 C150 370, 260 390, 355 335 C420 298, 435 220, 448 140" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="8 8" />

              <!-- 路线高亮层 -->
              <path
                v-show="routeMode === 'train'"
                d="M92 305 L185 305 L335 305 L438 270"
                fill="none"
                stroke="#0c4a6e"
                stroke-width="6"
                stroke-linecap="round"
                stroke-dasharray="10 8"
                class="route-dash"
              />
              <path
                v-show="routeMode === 'plane'"
                d="M96 92 L185 160 L335 160 L448 140"
                fill="none"
                stroke="#0284c7"
                stroke-width="6"
                stroke-linecap="round"
                stroke-dasharray="10 8"
                class="route-dash"
              />
              <path
                v-show="routeMode === 'car'"
                d="M30 385 C150 370, 260 390, 355 335 C390 315, 420 295, 442 265"
                fill="none"
                stroke="#c58a2b"
                stroke-width="7"
                stroke-linecap="round"
              />

              <!-- 高铁站点 -->
              <g transform="translate(92, 305)">
                <circle r="18" fill="#0c4a6e" />
                <path d="M-7 -6h14v9h-14z M-4 -9h8 M-5 8l-2 4M5 8l2 4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" />
                <rect x="-46" y="26" width="92" height="24" rx="12" fill="#0b2b3e" />
                <text x="0" y="42" text-anchor="middle" fill="#ffffff" font-size="11">星澜海湾站</text>
              </g>

              <!-- 机场站点 -->
              <g transform="translate(96, 92)">
                <circle r="18" fill="#0284c7" />
                <path d="M0 -10 L2.2 -2.5 L9 1.5 L9 3.8 L2.2 2.5 L1.2 9 L-1.2 9 L-2.2 2.5 L-9 3.8 L-9 1.5 L-2.2 -2.5 Z" fill="#ffffff" />
                <rect x="-40" y="26" width="80" height="24" rx="12" fill="#0b2b3e" />
                <text x="0" y="42" text-anchor="middle" fill="#ffffff" font-size="11">国际机场</text>
              </g>

              <!-- 高速出口 -->
              <g transform="translate(30, 385)">
                <rect x="-10" y="-14" width="28" height="28" rx="6" fill="#d97706" />
                <text x="4" y="5" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">G</text>
                <text x="54" y="4" fill="#7c5c28" font-size="11" font-weight="600">滨海快速路出口</text>
              </g>

              <!-- 酒店位置脉冲标记 -->
              <g transform="translate(462, 254)">
                <circle r="34" fill="#c5a35e" opacity="0.2" />
                <circle r="24" fill="#c5a35e" opacity="0.28" />
                <circle r="16" fill="#0b2b3e" stroke="#d4b87c" stroke-width="3" />
                <path d="M-8 1c3-3.5 5-3.5 8 0s5 3.5 8 0" stroke="#d4b87c" stroke-width="2" fill="none" stroke-linecap="round" />
                <rect x="26" y="-24" width="132" height="48" rx="12" fill="#0b2b3e" />
                <text x="40" y="-4" fill="#d4b87c" font-size="11" letter-spacing="1">STARLAN</text>
                <text x="40" y="15" fill="#ffffff" font-size="13" font-weight="600">星澜港湾酒店</text>
              </g>

              <!-- 指南针与比例尺 -->
              <g transform="translate(676, 46)">
                <circle r="22" fill="rgba(255,255,255,0.88)" />
                <path d="M0 -14 L5 6 L0 3 L-5 6 Z" fill="#0b2b3e" />
                <text y="15" text-anchor="middle" font-size="8" font-weight="700" fill="#0b2b3e">N</text>
              </g>
              <g transform="translate(24, 420)" font-size="10" fill="#475569">
                <rect x="0" y="-8" width="40" height="4" fill="#475569" />
                <rect x="40" y="-8" width="40" height="4" fill="#94a3b8" />
                <text x="0" y="-12">0</text>
                <text x="75" y="-12">5 km</text>
              </g>
            </svg>
          </div>

          <!-- 地图路线切换 -->
          <div class="grid grid-cols-3 gap-2 bg-white p-4">
            <button
              v-for="tab in routeTabs"
              :key="tab.key"
              type="button"
              class="rounded-2xl border px-3 py-2.5 text-left transition-all"
              :class="routeMode === tab.key ? 'border-ocean-900 bg-ocean-900 text-white' : 'border-sand-200 bg-sand-50 text-ocean-900 hover:border-champagne-400'"
              @click="routeMode = tab.key"
            >
              <div class="text-xs font-semibold">{{ tab.label }}</div>
              <div class="mt-0.5 hidden text-[11px] opacity-75 sm:block">{{ tab.desc }}</div>
            </button>
          </div>
        </div>

        <!-- 交通信息与联系方式 -->
        <div class="space-y-4 lg:col-span-5" v-reveal="80">
          <div
            v-for="(item, index) in transportInfo"
            :key="item.title"
            class="cursor-pointer rounded-2xl border bg-white p-5 transition-all"
            :class="
              (['train', 'plane', 'car'][index] as string) === routeMode
                ? 'border-champagne-400 shadow-soft ring-2 ring-champagne-400/20'
                : 'border-sand-200 hover:border-sand-300'
            "
            @click="routeMode = (['train', 'plane', 'car'][index] as RouteMode)"
          >
            <div class="flex items-start gap-4">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ocean-900 text-champagne-300">
                <BaseIcon :name="item.icon" :size="24" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <h4 class="font-serif text-lg font-semibold text-ocean-900">{{ item.title }}</h4>
                  <span class="rounded-full bg-champagne-200/50 px-2.5 py-0.5 text-[11px] font-medium text-champagne-700">{{ item.badge }}</span>
                </div>
                <p class="mt-0.5 text-xs font-medium text-slate-500">{{ item.subtitle }}</p>
                <p class="mt-2 text-sm text-slate-600">{{ item.description }}</p>
              </div>
            </div>
          </div>

          <div class="rounded-3xl bg-ocean-900 p-6 text-white">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-xs tracking-widest text-champagne-300">酒店地址</p>
                <p class="mt-1.5 font-serif text-lg font-medium">{{ address }}</p>
              </div>
              <button type="button" class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-champagne-200 hover:bg-white/20" aria-label="复制酒店地址" @click="copyAddress">
                <BaseIcon name="copy" :size="18" />
              </button>
            </div>
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
              <a href="tel:+864001888999" class="flex items-center gap-2 text-champagne-300 hover:underline">
                <BaseIcon name="phone" :size="16" />
                400-1888-999
              </a>
              <span class="text-xs text-white/60">礼宾部 24 小时在线 · 接机请提前 24h 预约</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes dash-march {
  to {
    stroke-dashoffset: -36;
  }
}
.route-dash {
  animation: dash-march 1.4s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .route-dash {
    animation: none;
  }
}
</style>
