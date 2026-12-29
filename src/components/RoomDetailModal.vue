<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getRecommendedRooms, getRoomById } from '@/data/hotel'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import type { RoomId } from '@/types/hotel'
import { formatMoney, todayISO } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const props = defineProps<{
  roomId: RoomId
}>()

const booking = useBookingStore()
const ui = useUiStore()

const currentRoomId = ref<RoomId>(props.roomId)
watch(
  () => props.roomId,
  (id) => {
    currentRoomId.value = id
  },
)

const room = computed(() => getRoomById(currentRoomId.value))
const recommended = computed(() => getRecommendedRooms(currentRoomId.value, 2))
const slideIndex = ref(0)
const touchStartX = ref<number | null>(null)

watch(currentRoomId, () => {
  slideIndex.value = 0
})

const nextSlide = () => {
  slideIndex.value = (slideIndex.value + 1) % room.value.images.length
}
const prevSlide = () => {
  slideIndex.value = (slideIndex.value - 1 + room.value.images.length) % room.value.images.length
}

const maxGuestsOptions = computed(() => Array.from({ length: room.value.maxGuests }, (_, i) => i + 1))

const estimateTotal = computed(() => {
  const nights = booking.pricing.value.nights || 1
  return room.value.price * nights
})

const handleBook = (id?: RoomId) => {
  booking.prefillRoomAndScroll(id ?? currentRoomId.value)
  ui.closeModal()
}

const open3D = () => {
  ui.openTour(currentRoomId.value)
}

const onTouchEnd = (e: TouchEvent) => {
  if (touchStartX.value === null) return
  const dx = e.changedTouches[0].clientX - touchStartX.value
  if (Math.abs(dx) > 45) {
    if (dx < 0) nextSlide()
    else prevSlide()
  }
  touchStartX.value = null
}
</script>

<template>
  <div
    class="fixed inset-0 z-[75] flex items-center justify-center bg-ocean-950/80 p-2 backdrop-blur-sm sm:p-6"
    role="dialog"
    aria-modal="true"
    :aria-label="`${room.name}详情`"
    @click.self="ui.closeModal()"
  >
    <div class="relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-sand-50 shadow-2xl">
      <button
        type="button"
        class="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-ocean-950/70 text-white backdrop-blur-md transition-colors hover:bg-champagne-400 hover:text-ocean-950"
        aria-label="关闭客房详情"
        @click="ui.closeModal()"
      >
        <BaseIcon name="close" :size="20" />
      </button>

      <!-- 主视觉轮播 -->
      <div class="relative h-72 w-full overflow-hidden bg-ocean-950 sm:h-[430px]" @touchstart.passive="touchStartX = $event.touches[0].clientX" @touchend.passive="onTouchEnd">
        <img
          v-for="(img, idx) in room.images"
          :key="img.src"
          :src="img.src"
          :alt="img.alt"
          class="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          :class="slideIndex === idx ? 'opacity-100' : 'opacity-0'"
        />
        <div class="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ocean-950/90 via-ocean-950/35 to-transparent" />

        <button
          type="button"
          class="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/40"
          aria-label="上一张图片"
          @click="prevSlide"
        >
          <BaseIcon name="chevron-left" :size="22" />
        </button>
        <button
          type="button"
          class="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/40"
          aria-label="下一张图片"
          @click="nextSlide"
        >
          <BaseIcon name="chevron-right" :size="22" />
        </button>

        <div class="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white sm:left-8 sm:right-8">
          <div>
            <span class="rounded-full bg-champagne-400 px-3 py-1 text-xs font-semibold text-ocean-950">{{ room.badge }}</span>
            <h2 class="mt-3 font-serif text-3xl font-semibold sm:text-4xl">{{ room.name }}</h2>
            <p class="mt-1 text-xs tracking-widest text-white/75">{{ room.enName }} · {{ room.images[slideIndex].caption }}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="rounded-lg bg-black/40 px-2.5 py-1 text-xs font-medium">{{ slideIndex + 1 }} / {{ room.images.length }}</span>
            <div class="hidden gap-2 sm:flex">
              <button
                v-for="(img, idx) in room.images"
                :key="img.src"
                type="button"
                class="h-12 w-16 overflow-hidden rounded-lg border-2 transition-all"
                :class="slideIndex === idx ? 'border-champagne-400' : 'border-white/30 opacity-70 hover:opacity-100'"
                :aria-label="`查看第 ${idx + 1} 张图片`"
                @click="slideIndex = idx"
              >
                <img :src="img.src" :alt="img.alt" class="h-full w-full object-cover" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12">
        <div class="p-6 sm:p-8 lg:col-span-8">
          <div class="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-600">
            <span class="flex items-center gap-1.5"><BaseIcon name="area" :size="16" class="text-champagne-600" />{{ room.areaLabel }}</span>
            <span class="flex items-center gap-1.5"><BaseIcon name="bed" :size="16" class="text-champagne-600" />{{ room.bed }}</span>
            <span class="flex items-center gap-1.5"><BaseIcon name="users" :size="16" class="text-champagne-600" />最多 {{ room.maxGuests }} 人</span>
            <span class="flex items-center gap-1.5"><BaseIcon name="map-pin" :size="16" class="text-champagne-600" />{{ room.floor }}</span>
            <span class="font-semibold text-champagne-700">★ {{ room.rating }}（{{ room.reviewCount }} 条评价）</span>
          </div>

          <p class="mt-5 text-[15px] leading-7 text-slate-700">{{ room.longDescription }}</p>
          <p class="mt-3 text-xs font-medium text-ocean-700">朝向说明：{{ room.orientation }}</p>

          <!-- 3D 看房入口 -->
          <div class="mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-ocean-950 to-ocean-800 p-5 text-white sm:flex-row sm:items-center">
            <div class="flex items-center gap-3.5">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-champagne-400/20 text-champagne-300">
                <BaseIcon name="cube" :size="26" />
              </div>
              <div>
                <h3 class="font-serif text-lg font-semibold">进入此房型的 3D 数字孪生模型</h3>
                <p class="mt-0.5 text-xs text-white/70">按 {{ room.dimensions.width }}m × {{ room.dimensions.depth }}m 等比建模，查看床朝向、卫浴与窗景关系</p>
              </div>
            </div>
            <button type="button" class="btn-gold shrink-0 !min-h-[44px] px-5 py-2 text-xs" @click="open3D">
              开启 3D 看房
              <BaseIcon name="arrow-right" :size="15" />
            </button>
          </div>

          <!-- 设施清单 -->
          <h3 class="mt-8 font-serif text-xl font-semibold text-ocean-900">客房设施与服务</h3>
          <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              v-for="item in room.amenities"
              :key="item.label"
              class="flex flex-col items-start gap-2 rounded-2xl border border-sand-200 bg-white p-3.5"
            >
              <BaseIcon :name="item.icon" :size="20" class="text-champagne-600" />
              <span class="text-xs font-medium leading-5 text-slate-700">{{ item.label }}</span>
            </div>
          </div>

          <!-- 住客评价 -->
          <h3 class="mt-8 font-serif text-xl font-semibold text-ocean-900">入住过这个房型的客人说</h3>
          <blockquote class="mt-4 rounded-2xl border border-sand-200 bg-white p-5">
            <p class="text-sm leading-7 text-slate-700">“{{ room.review.content }}”</p>
            <footer class="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span class="font-medium text-ocean-900">{{ room.review.author }}</span>
              <span>{{ room.review.tag }}</span>
            </footer>
          </blockquote>

          <!-- 相关推荐 -->
          <h3 class="mt-8 font-serif text-xl font-semibold text-ocean-900">你可能也喜欢</h3>
          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div v-for="rec in recommended" :key="rec.id" class="flex gap-3 rounded-2xl border border-sand-200 bg-white p-3">
              <img :src="rec.images[0].src" :alt="rec.name" class="h-24 w-24 shrink-0 rounded-xl object-cover" />
              <div class="flex min-w-0 flex-1 flex-col">
                <h4 class="truncate font-serif text-base font-semibold text-ocean-900">{{ rec.name }}</h4>
                <p class="text-xs text-slate-500">{{ rec.areaLabel }} · ¥{{ formatMoney(rec.price) }}/晚</p>
                <div class="mt-auto flex gap-2 pt-1 text-xs font-medium">
                  <button type="button" class="text-ocean-700 hover:text-champagne-700" @click="ui.openRoomDetail(rec.id)">查看详情</button>
                  <button type="button" class="text-champagne-700 hover:underline" @click="ui.openTour(rec.id)">3D 看房</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧预订卡 -->
        <aside class="border-t border-sand-200 bg-white p-6 sm:p-7 lg:col-span-4 lg:border-l lg:border-t-0">
          <div class="lg:sticky lg:top-6">
            <div class="flex items-baseline justify-between">
              <div>
                <span class="font-serif text-3xl font-bold text-ocean-900">¥{{ formatMoney(room.price) }}</span>
                <span class="ml-1 text-xs text-slate-500">/ 晚</span>
              </div>
              <span class="text-xs text-slate-400 line-through">¥{{ formatMoney(room.originalPrice) }}</span>
            </div>
            <p class="mt-1 text-xs font-medium text-emerald-700">官网直订含双人早餐，免预订服务费</p>

            <div class="mt-5 space-y-3">
              <div>
                <label class="mb-1 block text-xs font-medium text-slate-600">入住日期</label>
                <input v-model="booking.draft.checkIn" type="date" :min="todayISO()" class="field-input !min-h-[42px] text-sm" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-medium text-slate-600">退房日期</label>
                <input v-model="booking.draft.checkOut" type="date" :min="booking.draft.checkIn || todayISO()" class="field-input !min-h-[42px] text-sm" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-medium text-slate-600">入住人数</label>
                <select v-model.number="booking.draft.guests" class="field-input !min-h-[42px] text-sm">
                  <option v-for="n in maxGuestsOptions" :key="n" :value="n">{{ n }} 位宾客</option>
                </select>
              </div>
            </div>

            <div class="mt-4 flex items-center justify-between rounded-xl bg-sand-100 px-3.5 py-3 text-xs text-slate-600">
              <span>预估房费（{{ booking.pricing.value.nights || 1 }} 晚）</span>
              <span class="font-semibold text-ocean-900">¥{{ formatMoney(estimateTotal) }}</span>
            </div>

            <div class="mt-5 space-y-2.5">
              <button type="button" class="btn-ocean w-full" @click="handleBook()">立即预订此房型</button>
              <button type="button" class="btn-outline w-full" @click="open3D">
                <BaseIcon name="cube" :size="17" />
                先在 3D 里看看
              </button>
            </div>

            <ul class="mt-5 space-y-2 text-xs text-slate-500">
              <li class="flex items-center gap-2"><BaseIcon name="check" :size="14" class="text-emerald-600" />入住前一日 18:00 前可免费取消</li>
              <li class="flex items-center gap-2"><BaseIcon name="shield" :size="14" class="text-emerald-600" />预订回执编号全程可追溯</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
