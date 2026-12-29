<script setup lang="ts">
import { computed, ref } from 'vue'
import { rooms } from '@/data/hotel'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import type { RoomId } from '@/types/hotel'
import { formatMoney } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()
const booking = useBookingStore()

const filters = [
  { key: 'all', label: '全部房型' },
  { key: 'sea', label: '海景首选' },
  { key: 'garden', label: '庭院静谧' },
  { key: 'villa', label: '泳池独栋' },
  { key: 'business', label: '商务行政' },
] as const

const activeFilter = ref<(typeof filters)[number]['key']>('all')
const filteredRooms = computed(() =>
  activeFilter.value === 'all' ? rooms : rooms.filter((r) => r.category === activeFilter.value),
)

const open3D = (id: RoomId) => {
  ui.openTour(id)
}

const reserveRoom = (id: RoomId) => {
  booking.prefillRoomAndScroll(id)
  ui.pushToast('已为你选定房型，确认日期与联系方式即可提交', 'gold')
}
</script>

<template>
  <section id="rooms" class="bg-sand-50 py-20 sm:py-28">
    <div class="shell">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" v-reveal>
        <div class="max-w-xl">
          <span class="eyebrow">Rooms & Suites · 居停美学</span>
          <h2 class="section-title">每一扇窗，都是一幅海</h2>
        </div>
        <p class="max-w-md text-[15px] leading-7 text-slate-600">
          四种格局迥异的房型，均支持点击进入详情，或开启 <strong class="font-semibold text-ocean-900">3D 云看房</strong> 提前查看面宽、朝向与空间动线。
        </p>
      </div>

      <!-- 3D 云看房特色横幅 -->
      <div
        v-reveal
        class="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-r from-ocean-950 via-ocean-900 to-ocean-800 p-6 text-white shadow-lift sm:p-8"
      >
        <div class="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-champagne-400/15 blur-3xl" />
        <div class="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div class="flex items-start gap-4">
            <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-champagne-400/15 text-champagne-300 ring-1 ring-champagne-400/35">
              <BaseIcon name="cube" :size="30" />
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full bg-champagne-400 px-2.5 py-0.5 text-[11px] font-bold text-ocean-950">本站特色功能</span>
                <span class="text-xs tracking-wider text-champagne-200">REAL-TIME 3D ROOM TOUR</span>
              </div>
              <h3 class="mt-2.5 font-serif text-xl font-semibold sm:text-2xl">照片看不准空间？先进 3D 房间里转一圈</h3>
              <p class="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/70 sm:text-sm">
                支持旋转缩放、四种自然光影时段、白模结构、尺寸标注与二维户型图联动，点击编号热点听设施讲解。
              </p>
            </div>
          </div>
          <button type="button" class="btn-gold shrink-0" @click="open3D(booking.draft.roomId)">
            进入 3D 看房大厅
            <BaseIcon name="arrow-up-right" :size="18" />
          </button>
        </div>
      </div>

      <!-- 筛选栏 -->
      <div class="mt-10 flex flex-wrap items-center justify-between gap-4" v-reveal>
        <div class="flex flex-wrap gap-2" role="tablist" aria-label="房型筛选">
          <button
            v-for="f in filters"
            :key="f.key"
            type="button"
            role="tab"
            :aria-selected="activeFilter === f.key"
            class="min-h-[44px] rounded-full px-5 text-sm font-medium transition-all"
            :class="
              activeFilter === f.key
                ? 'bg-ocean-900 text-white shadow-soft'
                : 'border border-sand-200 bg-white text-slate-600 hover:border-ocean-900/30 hover:text-ocean-900'
            "
            @click="activeFilter = f.key"
          >
            {{ f.label }}
          </button>
        </div>
        <span class="text-xs text-slate-500">共 {{ filteredRooms.length }} 款房型 · 价格已含双早与服务费</span>
      </div>

      <!-- 房型卡片 -->
      <div class="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
        <article
          v-for="(room, index) in filteredRooms"
          :key="room.id"
          v-reveal="index % 2 === 0 ? 0 : 90"
          class="group flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
        >
          <div class="relative h-72 cursor-pointer overflow-hidden sm:h-80" @click="ui.openRoomDetail(room.id)">
            <img
              :src="room.images[0].src"
              :alt="room.images[0].alt"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-ocean-950/80 via-ocean-950/10 to-transparent" />
            <div class="absolute left-5 top-5 flex gap-2">
              <span class="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ocean-900 backdrop-blur-md">{{ room.badge }}</span>
            </div>
            <button
              type="button"
              class="absolute right-5 top-5 flex h-11 items-center gap-1.5 rounded-full bg-ocean-950/75 px-4 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-champagne-400 hover:text-ocean-950"
              aria-label="打开此房型的 3D 模型"
              @click.stop="open3D(room.id)"
            >
              <BaseIcon name="cube" :size="15" />
              3D 实景模型
            </button>
            <div class="absolute bottom-5 left-6 right-6 flex items-end justify-between text-white">
              <div>
                <p class="text-xs tracking-[0.2em] text-champagne-200">{{ room.enName }}</p>
                <h3 class="mt-1 font-serif text-2xl font-semibold sm:text-[28px]">{{ room.name }}</h3>
              </div>
              <div class="text-right">
                <span class="text-xs text-white/60 line-through">¥{{ formatMoney(room.originalPrice) }}</span>
                <div class="font-serif text-2xl font-bold text-champagne-300">¥{{ formatMoney(room.price) }}<span class="text-xs font-normal text-white/80"> /晚</span></div>
              </div>
            </div>
          </div>

          <div class="flex flex-1 flex-col p-6 sm:p-7">
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-slate-100 pb-4 text-xs text-slate-600">
              <span class="flex items-center gap-1.5"><BaseIcon name="area" :size="15" class="text-champagne-600" />{{ room.areaLabel }}</span>
              <span class="flex items-center gap-1.5"><BaseIcon name="bed" :size="15" class="text-champagne-600" />{{ room.bed }}</span>
              <span class="flex items-center gap-1.5"><BaseIcon name="eye" :size="15" class="text-champagne-600" />{{ room.viewLabel }}</span>
            </div>

            <p class="mt-4 text-sm leading-6 text-slate-600">{{ room.description }}</p>

            <div class="mt-4 flex flex-wrap gap-2">
              <span
                v-for="f in room.features"
                :key="f"
                class="rounded-full bg-sand-100 px-3 py-1 text-xs text-ocean-800"
              >
                {{ f }}
              </span>
            </div>

            <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
              <button
                type="button"
                class="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-ocean-800 hover:text-champagne-700"
                @click="ui.openRoomDetail(room.id)"
              >
                查看详情
                <BaseIcon name="arrow-up-right" :size="15" />
              </button>
              <div class="flex gap-2">
                <button type="button" class="btn-outline !min-h-[44px] px-4 py-2 text-xs" @click="open3D(room.id)">
                  <BaseIcon name="cube" :size="15" />
                  3D 看房
                </button>
                <button type="button" class="btn-ocean !min-h-[44px] px-5 py-2 text-xs" @click="reserveRoom(room.id)">
                  预订此房
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
