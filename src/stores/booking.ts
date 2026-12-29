import { computed, reactive, ref } from 'vue'
import { rooms, getRoomById } from '@/data/hotel'
import type { BookingDraft, RoomId } from '@/types/hotel'
import { addDaysISO, nightsBetween, todayISO } from '@/utils/date'

export const PROMO_CODE = 'STARLAN95'

function createInitialDraft(): BookingDraft {
  const start = addDaysISO(todayISO(), 7)
  return {
    name: '',
    phone: '',
    email: '',
    checkIn: start,
    checkOut: addDaysISO(start, 2),
    roomId: 'ocean-suite',
    guests: 2,
    notes: '',
    promoCode: '',
  }
}

const draft = reactive<BookingDraft>(createInitialDraft())
const promoApplied = ref(false)

export function useBookingStore() {
  const selectedRoom = computed(() => getRoomById(draft.roomId))
  const nights = computed(() => nightsBetween(draft.checkIn, draft.checkOut))

  const pricing = computed(() => {
    const validNights = Math.max(nights.value, 0)
    const subtotal = selectedRoom.value.price * validNights
    const discount = promoApplied.value ? Math.round(subtotal * 0.05) : 0
    return {
      nights: validNights,
      nightlyRate: selectedRoom.value.price,
      subtotal,
      discount,
      total: Math.max(subtotal - discount, 0),
    }
  })

  const setRoom = (roomId: RoomId) => {
    draft.roomId = roomId
  }

  const applyPromo = (code: string): { ok: boolean; message: string } => {
    const normalized = code.trim().toUpperCase()
    if (!normalized) {
      return { ok: false, message: '请输入礼遇码' }
    }
    if (normalized !== PROMO_CODE) {
      return { ok: false, message: '礼遇码无效或已过期，可在页面底部订阅获取专属礼遇码' }
    }
    draft.promoCode = PROMO_CODE
    promoApplied.value = true
    return { ok: true, message: '官网会员礼遇已生效：房费立享 95 折' }
  }

  const clearPromo = () => {
    draft.promoCode = ''
    promoApplied.value = false
  }

  const prefillRoomAndScroll = (roomId?: RoomId, guests?: number) => {
    if (roomId) draft.roomId = roomId
    if (guests) draft.guests = guests
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const quickSearch = (payload: { checkIn: string; checkOut: string; roomId?: RoomId; guests?: number }) => {
    if (payload.checkIn) draft.checkIn = payload.checkIn
    if (payload.checkOut) draft.checkOut = payload.checkOut
    if (payload.roomId) draft.roomId = payload.roomId
    if (payload.guests) draft.guests = payload.guests
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const resetStayIfNeeded = () => {
    const today = todayISO()
    if (!draft.checkIn || draft.checkIn < today) {
      draft.checkIn = addDaysISO(today, 7)
    }
    if (!draft.checkOut || draft.checkOut <= draft.checkIn) {
      draft.checkOut = addDaysISO(draft.checkIn, 2)
    }
  }

  return {
    rooms,
    draft,
    promoApplied,
    selectedRoom,
    nights,
    pricing,
    setRoom,
    applyPromo,
    clearPromo,
    prefillRoomAndScroll,
    quickSearch,
    resetStayIfNeeded,
  }
}
