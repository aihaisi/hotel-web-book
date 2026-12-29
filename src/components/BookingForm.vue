<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import type { BookingReceipt, RoomId } from '@/types/hotel'
import { formatDateCN, formatMoney, todayISO } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const booking = useBookingStore()
const ui = useUiStore()
const { draft, selectedRoom, pricing, promoApplied } = booking

const minDate = todayISO()
const errors = reactive<Record<string, string>>({})
const promoInput = ref('')
const promoError = ref('')
const promoMessage = ref('')
const submitting = ref(false)

const guestOptions = computed(() => {
  const max = selectedRoom.value.maxGuests
  const list = []
  for (let i = 1; i <= max; i++) {
    list.push({ value: i, label: i === 1 ? '1 位宾客' : `${i} 位宾客` })
  }
  return list
})

watch(selectedRoom, (room) => {
  if (draft.guests > room.maxGuests) {
    draft.guests = room.maxGuests
  }
})

watch(
  () => draft.checkIn,
  (val) => {
    if (val && (!draft.checkOut || draft.checkOut <= val)) {
      const d = new Date(val + 'T00:00:00')
      d.setDate(d.getDate() + 1)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      draft.checkOut = `${y}-${m}-${day}`
    }
    if (errors.checkIn) errors.checkIn = ''
    if (errors.checkOut) errors.checkOut = ''
  },
)

const validators: Record<string, () => string> = {
  name: () => {
    const v = draft.name.trim()
    if (!v) return '请填写您的称呼'
    if (v.length < 2) return '称呼至少 2 个字符'
    return ''
  },
  phone: () => {
    const v = draft.phone.replace(/\s+/g, '')
    if (!v) return '请填写联系电话，方便接收预订确认'
    if (!/^1[3-9]\d{9}$/.test(v)) return '请输入 11 位有效中国大陆手机号'
    return ''
  },
  email: () => {
    const v = draft.email.trim()
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return '邮箱格式不正确，请检查后重试'
    return ''
  },
  checkIn: () => {
    if (!draft.checkIn) return '请选择入住日期'
    if (draft.checkIn < todayISO()) return '入住日期不能早于今天'
    return ''
  },
  checkOut: () => {
    if (!draft.checkOut) return '请选择退房日期'
    if (draft.checkOut <= draft.checkIn) return '退房日期需晚于入住日期'
    return ''
  },
}

const validateField = (field: string) => {
  const fn = validators[field]
  if (!fn) return true
  errors[field] = fn()
  return !errors[field]
}

const validateAll = () => {
  const fields = ['name', 'phone', 'email', 'checkIn', 'checkOut']
  let firstInvalid = ''
  fields.forEach((f) => {
    if (!validateField(f) && !firstInvalid) firstInvalid = f
  })
  if (firstInvalid) {
    document.getElementById(`book-${firstInvalid}`)?.focus()
    return false
  }
  return true
}

const handleApplyPromo = () => {
  promoMessage.value = ''
  promoError.value = ''
  const result = booking.applyPromo(promoInput.value)
  if (result.ok) {
    promoMessage.value = result.message
    promoInput.value = ''
  } else {
    promoError.value = result.message
  }
}

const makeOrderNo = () => {
  const now = new Date()
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  return `SL${ymd}${String(Math.floor(1000 + Math.random() * 9000))}`
}

const handleSubmit = () => {
  if (submitting.value) return
  if (!validateAll()) {
    ui.pushToast('请先检查标红的表单信息')
    return
  }
  submitting.value = true
  window.setTimeout(() => {
    const receipt: BookingReceipt = {
      orderNo: makeOrderNo(),
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      roomId: draft.roomId as RoomId,
      roomName: selectedRoom.value.name,
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      nights: pricing.value.nights,
      guests: draft.guests,
      name: draft.name.trim(),
      phone: draft.phone.replace(/\s+/g, ''),
      email: draft.email.trim(),
      notes: draft.notes.trim(),
      subtotal: pricing.value.subtotal,
      discount: pricing.value.discount,
      total: pricing.value.total,
      promoApplied: promoApplied.value,
    }
    submitting.value = false
    ui.openBookingSuccess(receipt)
  }, 650)
}
</script>

<template>
  <section id="booking" class="bg-sand-100 py-20 sm:py-24">
    <div class="shell">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end" v-reveal>
        <div>
          <span class="eyebrow">Online Booking · 官网直订</span>
          <h2 class="section-title">锁定你的理想行程</h2>
        </div>
        <p class="max-w-md text-sm leading-6 text-slate-500">
          日期、人数与房型信息实时联动右侧价格明细，支持会员礼遇码抵扣。填写后即刻生成专属预订回执。
        </p>
      </div>

      <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start" v-reveal>
        <!-- 左侧行程与价格明细 -->
        <aside class="overflow-hidden rounded-3xl bg-ocean-900 text-white shadow-lift lg:col-span-5 lg:sticky lg:top-24">
          <div class="relative h-60 overflow-hidden">
            <img
              :key="selectedRoom.id"
              :src="selectedRoom.images[0].src"
              :alt="selectedRoom.name"
              class="h-full w-full object-cover transition-transform duration-700"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-ocean-950 via-ocean-950/25 to-transparent" />
            <span class="absolute left-5 top-5 rounded-full bg-champagne-400 px-3 py-1 text-xs font-semibold text-ocean-950">
              {{ selectedRoom.badge }}
            </span>
            <div class="absolute bottom-4 left-6 right-6 flex items-end justify-between">
              <div>
                <p class="text-xs tracking-widest text-champagne-200">{{ selectedRoom.enName }}</p>
                <h3 class="mt-1 font-serif text-2xl font-semibold text-white">{{ selectedRoom.name }}</h3>
              </div>
              <span class="rounded-lg bg-white/15 px-2.5 py-1 text-xs text-white backdrop-blur-md">{{ selectedRoom.viewLabel }}</span>
            </div>
          </div>

          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3.5 text-sm">
              <div>
                <div class="text-white font-medium">{{ formatDateCN(draft.checkIn) }}</div>
                <div class="mt-0.5 text-xs text-white/60">15:00 后入住</div>
              </div>
              <div class="rounded-full border border-champagne-400/40 bg-champagne-400/15 px-3 py-1 text-xs font-semibold text-champagne-200">
                共 {{ pricing.nights }} 晚
              </div>
              <div class="text-right">
                <div class="text-white font-medium">{{ formatDateCN(draft.checkOut) }}</div>
                <div class="mt-0.5 text-xs text-white/60">12:00 前退房</div>
              </div>
            </div>

            <ul class="mt-5 space-y-2.5 text-xs text-white/80">
              <li v-for="perk in ['含双人自助早餐（价值 ¥198/位）', '入住前一日 18:00 前免费取消或改期', '提前备注偏好，礼宾提前备好客房']" :key="perk" class="flex items-center gap-2">
                <BaseIcon name="check-circle" :size="15" class="text-champagne-300" />
                {{ perk }}
              </li>
            </ul>

            <div class="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-sm">
              <div class="flex justify-between text-white/75">
                <span>房费（¥{{ formatMoney(pricing.nightlyRate) }} × {{ pricing.nights }} 晚）</span>
                <span>¥{{ formatMoney(pricing.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-white/75">
                <span>税费及 10% 服务费</span>
                <span class="text-emerald-300">已包含</span>
              </div>
              <div v-if="promoApplied" class="flex items-center justify-between text-champagne-300">
                <span class="flex items-center gap-2">
                  会员礼遇 95 折
                  <button type="button" class="text-xs text-white/50 underline hover:text-white" @click="booking.clearPromo">移除</button>
                </span>
                <span>- ¥{{ formatMoney(pricing.discount) }}</span>
              </div>
              <div class="flex items-baseline justify-between pt-2">
                <span class="text-sm text-white/80">订单预估总额</span>
                <span class="font-serif text-3xl font-bold text-champagne-300">¥{{ formatMoney(pricing.total) }}</span>
              </div>
            </div>
          </div>
        </aside>

        <!-- 右侧表单 -->
        <div class="rounded-3xl border border-sand-200 bg-white p-6 shadow-soft sm:p-9 lg:col-span-7">
          <div class="mb-7 flex flex-wrap items-center gap-2 text-xs">
            <span class="rounded-full bg-ocean-900 px-3 py-1.5 font-medium text-white">1 填写信息</span>
            <span class="h-px w-5 bg-sand-300" />
            <span class="rounded-full bg-sand-100 px-3 py-1.5 font-medium text-slate-600">2 确认明细</span>
            <span class="h-px w-5 bg-sand-300" />
            <span class="rounded-full bg-sand-100 px-3 py-1.5 font-medium text-slate-600">3 获取回执</span>
          </div>

          <form novalidate @submit.prevent="handleSubmit">
            <div class="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
              <div>
                <label for="book-name" class="field-label">
                  您的称呼 <span class="text-red-500">*</span>
                </label>
                <input
                  id="book-name"
                  v-model="draft.name"
                  type="text"
                  autocomplete="name"
                  placeholder="如：林女士"
                  class="field-input"
                  :class="{ 'field-input-error': errors.name }"
                  :aria-invalid="Boolean(errors.name)"
                  @blur="validateField('name')"
                  @input="errors.name = ''"
                />
                <p v-if="errors.name" class="mt-1.5 text-xs text-red-600">{{ errors.name }}</p>
              </div>

              <div>
                <label for="book-phone" class="field-label">
                  联系电话 <span class="text-red-500">*</span>
                </label>
                <input
                  id="book-phone"
                  v-model="draft.phone"
                  type="tel"
                  inputmode="numeric"
                  autocomplete="tel"
                  maxlength="13"
                  placeholder="11 位手机号码"
                  class="field-input"
                  :class="{ 'field-input-error': errors.phone }"
                  :aria-invalid="Boolean(errors.phone)"
                  @blur="validateField('phone')"
                  @input="errors.phone = ''"
                />
                <p v-if="errors.phone" class="mt-1.5 text-xs text-red-600">{{ errors.phone }}</p>
              </div>

              <div>
                <label for="book-email" class="field-label">电子邮箱 <span class="font-normal text-slate-400">（选填，接收电子回执）</span></label>
                <input
                  id="book-email"
                  v-model="draft.email"
                  type="email"
                  autocomplete="email"
                  placeholder="name@example.com"
                  class="field-input"
                  :class="{ 'field-input-error': errors.email }"
                  :aria-invalid="Boolean(errors.email)"
                  @blur="validateField('email')"
                  @input="errors.email = ''"
                />
                <p v-if="errors.email" class="mt-1.5 text-xs text-red-600">{{ errors.email }}</p>
              </div>

              <div>
                <label for="book-room" class="field-label">选择房型 <span class="text-red-500">*</span></label>
                <select id="book-room" :value="draft.roomId" class="field-input" @change="booking.setRoom(($event.target as HTMLSelectElement).value as RoomId)">
                  <option v-for="room in booking.rooms" :key="room.id" :value="room.id">
                    {{ room.name }}（{{ room.areaLabel }} · ¥{{ formatMoney(room.price) }}/晚）
                  </option>
                </select>
              </div>

              <div>
                <label for="book-checkin" class="field-label">入住日期 <span class="text-red-500">*</span></label>
                <input
                  id="book-checkin"
                  v-model="draft.checkIn"
                  type="date"
                  :min="minDate"
                  class="field-input"
                  :class="{ 'field-input-error': errors.checkIn }"
                  @blur="validateField('checkIn')"
                  @change="errors.checkIn = ''"
                />
                <p v-if="errors.checkIn" class="mt-1.5 text-xs text-red-600">{{ errors.checkIn }}</p>
              </div>

              <div>
                <label for="book-checkout" class="field-label">退房日期 <span class="text-red-500">*</span></label>
                <input
                  id="book-checkout"
                  v-model="draft.checkOut"
                  type="date"
                  :min="draft.checkIn || minDate"
                  class="field-input"
                  :class="{ 'field-input-error': errors.checkOut }"
                  @blur="validateField('checkOut')"
                  @change="errors.checkOut = ''"
                />
                <p v-if="errors.checkOut" class="mt-1.5 text-xs text-red-600">{{ errors.checkOut }}</p>
              </div>

              <div class="sm:col-span-2">
                <label for="book-guests" class="field-label">入住人数 <span class="font-normal text-slate-400">（{{ selectedRoom.name }}最多可住 {{ selectedRoom.maxGuests }} 人）</span></label>
                <select id="book-guests" v-model.number="draft.guests" class="field-input">
                  <option v-for="opt in guestOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>

              <div class="sm:col-span-2">
                <label for="book-notes" class="field-label">特殊需求备注 <span class="font-normal text-slate-400">{{ draft.notes.length }} / 200</span></label>
                <textarea
                  id="book-notes"
                  v-model="draft.notes"
                  rows="3"
                  maxlength="200"
                  class="field-input resize-none py-3"
                  placeholder="如：希望高楼层看日出、蜜月布置、需要婴儿床或接送机服务（礼宾将在 2 小时内致电确认）"
                />
              </div>

              <div class="sm:col-span-2 rounded-2xl bg-sand-100 p-4">
                <label for="book-promo" class="mb-2 block text-xs font-semibold text-ocean-900">会员礼遇码（订阅页底部可免费领取）</label>
                <div class="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="book-promo"
                    v-model="promoInput"
                    type="text"
                    class="field-input bg-white uppercase"
                    placeholder="输入礼遇码，如 STARLAN95"
                    :disabled="promoApplied"
                    @keyup.enter.prevent="handleApplyPromo"
                  />
                  <button
                    type="button"
                    class="btn-outline shrink-0 px-6"
                    :disabled="promoApplied"
                    @click="handleApplyPromo"
                  >
                    {{ promoApplied ? '已生效' : '立即使用' }}
                  </button>
                </div>
                <p v-if="promoError" class="mt-2 text-xs text-red-600">{{ promoError }}</p>
                <p v-if="promoMessage" class="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <BaseIcon name="check-circle" :size="14" /> {{ promoMessage }}
                </p>
              </div>
            </div>

            <div class="mt-7 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
              <p class="max-w-xs text-xs leading-5 text-slate-500">
                课程设计模拟预订，不产生真实扣费。提交后生成可复制的电子行程回执。
              </p>
              <button type="submit" class="btn-ocean w-full sm:w-auto sm:min-w-[220px]" :disabled="submitting">
                <span v-if="submitting" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                {{ submitting ? '正在生成预订回执…' : `提交预订 · ¥${formatMoney(pricing.total)}` }}
                <BaseIcon v-if="!submitting" name="arrow-right" :size="17" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>
