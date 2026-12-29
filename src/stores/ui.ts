import { reactive, readonly, ref } from 'vue'
import type { BookingReceipt, RoomId } from '@/types/hotel'

export type ModalState =
  | { type: 'room-detail'; roomId: RoomId }
  | { type: 'tour'; roomId: RoomId }
  | { type: 'booking-success'; receipt: BookingReceipt }
  | { type: 'concierge'; service: string; kind: 'dining' | 'spa' }

interface ToastItem {
  id: number
  text: string
  tone: 'dark' | 'gold'
}

const activeModal = ref<ModalState | null>(null)
const toasts = reactive<ToastItem[]>([])
let toastSeed = 0

export function useUiStore() {
  const openModal = (modal: ModalState) => {
    activeModal.value = modal
  }

  const closeModal = () => {
    activeModal.value = null
  }

  const openRoomDetail = (roomId: RoomId) => openModal({ type: 'room-detail', roomId })
  const openTour = (roomId: RoomId) => openModal({ type: 'tour', roomId })

  const openBookingSuccess = (receipt: BookingReceipt) =>
    openModal({ type: 'booking-success', receipt })

  const openConcierge = (service: string, kind: 'dining' | 'spa') =>
    openModal({ type: 'concierge', service, kind })

  const pushToast = (text: string, tone: 'dark' | 'gold' = 'dark') => {
    const id = ++toastSeed
    toasts.push({ id, text, tone })
    window.setTimeout(() => {
      const index = toasts.findIndex((t) => t.id === id)
      if (index !== -1) toasts.splice(index, 1)
    }, 3200)
  }

  return {
    activeModal,
    toasts: readonly(toasts) as readonly ToastItem[],
    openModal,
    closeModal,
    openRoomDetail,
    openTour,
    openBookingSuccess,
    openConcierge,
    pushToast,
  }
}
