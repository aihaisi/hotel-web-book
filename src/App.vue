<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import BookingForm from './components/BookingForm.vue'
import RoomShowcase from './components/RoomShowcase.vue'
import DiningSection from './components/DiningSection.vue'
import SpaSection from './components/SpaSection.vue'
import EventsSection from './components/EventsSection.vue'
import GallerySection from './components/GallerySection.vue'
import LocationSection from './components/LocationSection.vue'
import ReviewsSection from './components/ReviewsSection.vue'
import FaqSection from './components/FaqSection.vue'
import SubscribeSection from './components/SubscribeSection.vue'
import FooterSection from './components/FooterSection.vue'
import BaseIcon from './components/BaseIcon.vue'
import RoomDetailModal from './components/RoomDetailModal.vue'
import BookingSuccessModal from './components/BookingSuccessModal.vue'
import ConciergeModal from './components/ConciergeModal.vue'
import { useUiStore } from './stores/ui'
import { useBookingStore } from './stores/booking'
import type { RoomId } from './types/hotel'

// 3D 看房模块含 Three.js 与建模代码，按需异步加载（首次打开时才下载独立 chunk）
const RoomTour3D = defineAsyncComponent(() => import('./components/RoomTour3D.vue'))

const ui = useUiStore()
const booking = useBookingStore()
const { activeModal } = ui

const detailModal = computed(() => (activeModal.value?.type === 'room-detail' ? activeModal.value : null))
const tourModal = computed(() => (activeModal.value?.type === 'tour' ? activeModal.value : null))
const receiptModal = computed(() => (activeModal.value?.type === 'booking-success' ? activeModal.value : null))
const conciergeModal = computed(() => (activeModal.value?.type === 'concierge' ? activeModal.value : null))

const showBackTop = ref(false)

watch(activeModal, (modal) => {
  document.body.style.overflow = modal ? 'hidden' : ''
})

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && activeModal.value) {
    ui.closeModal()
  }
}

const onScroll = () => {
  showBackTop.value = window.scrollY > 700
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  booking.resetStayIfNeeded()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onScroll)
  document.body.style.overflow = ''
})

const handleTourSwitch = (id: RoomId) => {
  ui.openModal({ type: 'tour', roomId: id })
}

const handleBookFromTour = (id: RoomId) => {
  ui.closeModal()
  booking.prefillRoomAndScroll(id)
  ui.pushToast('已为你选好房型，补充联系方式即可提交预订', 'gold')
}
</script>

<template>
  <div class="min-h-screen bg-sand-50">
    <a
      href="#booking"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-ocean-900 focus:px-4 focus:py-2 focus:text-white"
    >
      跳至在线预订
    </a>

    <SiteHeader />

    <main>
      <HeroSection />
      <BookingForm />
      <RoomShowcase />
      <DiningSection />
      <SpaSection />
      <EventsSection />
      <GallerySection />
      <LocationSection />
      <ReviewsSection />
      <FaqSection />
      <SubscribeSection />
    </main>

    <FooterSection />

    <!-- 弹层统一由 activeModal 状态管理：保证 ESC 关闭、焦点与滚动锁行为可预期 -->
    <Transition name="modal-fade">
      <RoomDetailModal v-if="detailModal" :room-id="detailModal.roomId" />
    </Transition>

    <Transition name="modal-fade">
      <Suspense v-if="tourModal">
        <RoomTour3D
          :room-id="tourModal.roomId"
          @switch-room="handleTourSwitch"
          @book-room="handleBookFromTour"
          @open-detail="ui.openRoomDetail"
        />
        <template #fallback>
          <div class="fixed inset-0 z-[80] flex items-center justify-center bg-ocean-950/90 text-white">
            <div class="flex items-center gap-3 rounded-full bg-ocean-900 px-6 py-4 text-sm shadow-xl">
              <span class="h-4 w-4 animate-spin rounded-full border-2 border-champagne-300 border-t-transparent" />
              正在加载 3D 看房引擎（首次加载后自动缓存）…
            </div>
          </div>
        </template>
      </Suspense>
    </Transition>

    <Transition name="modal-fade">
      <BookingSuccessModal v-if="receiptModal" :receipt="receiptModal.receipt" />
    </Transition>

    <Transition name="modal-fade">
      <ConciergeModal v-if="conciergeModal" :service="conciergeModal.service" :kind="conciergeModal.kind" />
    </Transition>

    <!-- 全局 Toast 反馈 -->
    <div class="pointer-events-none fixed bottom-5 right-4 z-[130] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2.5 sm:right-6">
      <TransitionGroup
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-3 scale-95"
        leave-active-class="transition duration-200 ease-in absolute"
        leave-to-class="opacity-0 translate-x-4"
      >
        <div
          v-for="t in ui.toasts"
          :key="t.id"
          class="pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium text-white shadow-lift backdrop-blur-md sm:text-sm"
          :class="t.tone === 'gold' ? 'bg-ocean-900/95 ring-1 ring-champagne-400/45' : 'bg-slate-900/90'"
          role="status"
        >
          <BaseIcon name="check-circle" :size="18" class="text-champagne-300" />
          <span>{{ t.text }}</span>
        </div>
      </TransitionGroup>
    </div>

    <!-- 回到顶部浮动按钮 -->
    <Transition name="modal-fade">
      <button
        v-if="showBackTop && !activeModal"
        type="button"
        class="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-ocean-900/90 text-champagne-200 shadow-soft backdrop-blur-md transition-colors hover:bg-ocean-900"
        aria-label="返回顶部"
        title="返回顶部"
        @click="scrollToTop"
      >
        <BaseIcon name="arrow-up" :size="18" />
      </button>
    </Transition>
  </div>
</template>
