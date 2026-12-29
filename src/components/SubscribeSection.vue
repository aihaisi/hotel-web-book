<script setup lang="ts">
import { ref } from 'vue'
import { useBookingStore, PROMO_CODE } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import BaseIcon from './BaseIcon.vue'

const booking = useBookingStore()
const ui = useUiStore()

const email = ref('')
const errorMsg = ref('')
const subscribedEmail = ref('')

const STORAGE_KEY = 'starlan_member_email'

try {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved) subscribedEmail.value = saved
} catch {
  // 隐私模式下忽略本地存储异常
}

const handleSubscribe = () => {
  const v = email.value.trim()
  if (!v) {
    errorMsg.value = '请输入您的电子邮箱地址'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    errorMsg.value = '邮箱格式不正确，例如 name@example.com'
    return
  }
  errorMsg.value = ''
  subscribedEmail.value = v
  try {
    window.localStorage.setItem(STORAGE_KEY, v)
  } catch {
    // 忽略存储失败
  }
  ui.pushToast('订阅成功！您的专属礼遇码已生成', 'gold')
}

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(PROMO_CODE)
    ui.pushToast(`礼遇码 ${PROMO_CODE} 已复制`, 'gold')
  } catch {
    ui.pushToast(`请手动记下礼遇码：${PROMO_CODE}`, 'gold')
  }
}

const usePromoNow = () => {
  booking.applyPromo(PROMO_CODE)
  booking.prefillRoomAndScroll()
  ui.pushToast(`礼遇码 ${PROMO_CODE} 已自动填入预订表单`, 'gold')
}
</script>

<template>
  <section id="subscribe" class="bg-sand-50 pb-20 pt-4 sm:pb-28">
    <div class="shell">
      <div class="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-ocean-950 via-ocean-900 to-ocean-800 px-6 py-14 text-white shadow-lift sm:px-12 sm:py-16 lg:px-16" v-reveal>
        <!-- 装饰海浪线条 -->
        <svg class="pointer-events-none absolute -right-12 -top-10 h-72 w-72 text-champagne-400/10" viewBox="0 0 200 200" fill="none" aria-hidden="true">
          <circle cx="100" cy="100" r="80" stroke="currentColor" stroke-width="1" />
          <circle cx="100" cy="100" r="60" stroke="currentColor" stroke-width="1" />
          <circle cx="100" cy="100" r="40" stroke="currentColor" stroke-width="1" />
        </svg>

        <div class="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div class="lg:col-span-6">
            <span class="eyebrow eyebrow-light">Starlan Club · 会员礼遇</span>
            <h2 class="mt-3 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
              订阅月度海岸灵感<br />首住立享 95 折礼遇
            </h2>
            <p class="mt-4 max-w-md text-sm leading-7 text-white/70">
              每月一封精选邮件：潮汐日历、主厨时令菜单与季节限定套餐。订阅成功即赠专属会员码，可在上方预订表单直接抵扣。
            </p>
          </div>

          <div class="lg:col-span-6">
            <form v-if="!subscribedEmail" class="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md sm:p-8" novalidate @submit.prevent="handleSubscribe">
              <label for="subscribe-email" class="mb-2 block text-xs font-medium text-white/80">电子邮箱地址</label>
              <div class="flex flex-col gap-3 sm:flex-row">
                <input
                  id="subscribe-email"
                  v-model="email"
                  type="email"
                  class="min-h-[50px] flex-1 rounded-full border border-white/20 bg-white/95 px-5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-champagne-400"
                  :class="{ 'ring-2 ring-red-400': errorMsg }"
                  placeholder="you@example.com"
                  @input="errorMsg = ''"
                />
                <button type="submit" class="btn-gold shrink-0 px-7">领取礼遇码</button>
              </div>
              <p v-if="errorMsg" class="mt-2.5 text-xs text-red-300">{{ errorMsg }}</p>
              <p v-else class="mt-3 text-xs text-white/50">我们尊重您的隐私，不会发送垃圾邮件，可随时取消订阅。</p>
            </form>

            <!-- 会员卡 -->
            <div v-else class="rounded-3xl border border-champagne-400/40 bg-gradient-to-br from-champagne-200/15 to-white/5 p-6 backdrop-blur-md sm:p-8">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-[10px] font-semibold tracking-[0.28em] text-champagne-300">STARLAN MEMBER PASS</p>
                  <p class="mt-1 font-serif text-lg font-semibold">恭喜成为星澜会员</p>
                </div>
                <BaseIcon name="gift" :size="28" class="text-champagne-300" />
              </div>
              <p class="mt-2 text-xs text-white/65">已绑定邮箱：{{ subscribedEmail }}</p>

              <div class="mt-5 flex items-center justify-between rounded-2xl bg-ocean-950/55 px-5 py-4 ring-1 ring-champagne-400/30">
                <div>
                  <p class="text-[11px] text-white/55">您的专属礼遇码</p>
                  <p class="font-display text-2xl font-bold tracking-[0.18em] text-champagne-300">{{ PROMO_CODE }}</p>
                </div>
                <button type="button" class="flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 px-4 text-xs text-white hover:bg-white/10" @click="copyCode">
                  <BaseIcon name="copy" :size="14" />
                  复制
                </button>
              </div>

              <div class="mt-5 flex flex-wrap gap-3">
                <button type="button" class="btn-gold flex-1 !min-h-[44px] py-2.5 text-xs" @click="usePromoNow">
                  使用礼遇码去预订
                  <BaseIcon name="arrow-right" :size="15" />
                </button>
                <button type="button" class="min-h-[44px] px-4 text-xs text-white/60 underline-offset-4 hover:text-white hover:underline" @click="subscribedEmail = ''">
                  更换邮箱
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
