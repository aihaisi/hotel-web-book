<script setup lang="ts">
import { ref } from 'vue'
import { getRoomById } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import type { BookingReceipt } from '@/types/hotel'
import { formatDateCN, formatMoney } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const props = defineProps<{
  receipt: BookingReceipt
}>()

const ui = useUiStore()
const copied = ref(false)

const copyText = async (text: string, tip: string) => {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  ui.pushToast(tip, 'gold')
}

const copyOrderNo = () => copyText(props.receipt.orderNo, `预订编号 ${props.receipt.orderNo} 已复制`)

const copyItinerary = () => {
  const r = props.receipt
  const text = [
    '【星澜港湾酒店 · 预订回执】',
    `预订编号：${r.orderNo}`,
    `宾客：${r.name}（${r.phone}）`,
    `房型：${r.roomName}`,
    `入住：${r.checkIn} 15:00 后`,
    `退房：${r.checkOut} 12:00 前（共 ${r.nights} 晚）`,
    `人数：${r.guests} 位`,
    `房费合计：¥${formatMoney(r.total)}${r.promoApplied ? '（已享会员 95 折）' : ''}`,
    r.notes ? `备注：${r.notes}` : '',
    '地址：星澜市海湾区星澜大道 188 号 · 礼宾热线 400-1888-999',
  ]
    .filter(Boolean)
    .join('\n')
  copyText(text, '行程回执已复制，可直接粘贴分享')
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 2000)
}

const room = getRoomById(props.receipt.roomId)
</script>

<template>
  <div class="fixed inset-0 z-[85] flex items-center justify-center bg-ocean-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="预订回执" @click.self="ui.closeModal()">
    <div class="modal-pop-enter-active max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-sand-50 shadow-2xl">
      <div class="relative bg-ocean-900 px-6 pb-6 pt-8 text-center text-white sm:px-8">
        <button
          type="button"
          class="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
          aria-label="关闭回执"
          @click="ui.closeModal()"
        >
          <BaseIcon name="close" :size="20" />
        </button>
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-champagne-400/15 text-champagne-300 ring-1 ring-champagne-400/40">
          <BaseIcon name="check-circle" :size="34" />
        </div>
        <h3 class="mt-4 font-serif text-2xl font-semibold">预订申请提交成功</h3>
        <p class="mt-1.5 text-xs text-white/65">礼宾团队将按您预留的电话确认房态与到店细节</p>
        <div class="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs tracking-wider text-champagne-200">
          编号 {{ receipt.orderNo }}
          <button type="button" class="text-white/70 hover:text-white" aria-label="复制预订编号" @click="copyOrderNo">
            <BaseIcon name="copy" :size="14" />
          </button>
        </div>
      </div>

      <div class="p-6 sm:p-8">
        <div class="flex gap-4 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-sand-200">
          <img :src="room.images[0].src" :alt="room.name" class="h-20 w-24 shrink-0 rounded-xl object-cover" />
          <div class="min-w-0">
            <h4 class="font-serif text-lg font-semibold text-ocean-900">{{ receipt.roomName }}</h4>
            <p class="mt-1 text-xs text-slate-500">{{ room.areaLabel }} · {{ room.bed }} · {{ receipt.guests }} 位宾客</p>
            <p class="mt-1.5 text-xs font-medium text-ocean-700">{{ formatDateCN(receipt.checkIn) }} → {{ formatDateCN(receipt.checkOut) }}</p>
          </div>
        </div>

        <dl class="mt-5 space-y-2.5 rounded-2xl border border-sand-200 bg-white p-4 text-sm">
          <div class="flex justify-between">
            <dt class="text-slate-500">预订人</dt>
            <dd class="font-medium text-slate-800">{{ receipt.name }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-slate-500">联系电话</dt>
            <dd class="font-medium text-slate-800">{{ receipt.phone }}</dd>
          </div>
          <div v-if="receipt.email" class="flex justify-between">
            <dt class="text-slate-500">电子邮箱</dt>
            <dd class="max-w-[200px] truncate text-slate-700">{{ receipt.email }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-slate-500">提交时间</dt>
            <dd class="text-xs text-slate-600">{{ receipt.createdAt }}</dd>
          </div>
          <div v-if="receipt.notes" class="border-t border-sand-100 pt-2.5 text-xs text-slate-600">
            <span class="text-slate-400">备注：</span>{{ receipt.notes }}
          </div>
        </dl>

        <div class="mt-4 rounded-2xl bg-champagne-200/30 p-4">
          <div class="flex justify-between text-xs text-slate-600">
            <span>房费小计（{{ receipt.nights }} 晚）</span>
            <span>¥{{ formatMoney(receipt.subtotal) }}</span>
          </div>
          <div v-if="receipt.promoApplied" class="mt-1.5 flex justify-between text-xs text-champagne-700">
            <span>会员 95 折礼遇</span>
            <span>- ¥{{ formatMoney(receipt.discount) }}</span>
          </div>
          <div class="mt-2 flex items-baseline justify-between border-t border-champagne-400/25 pt-2.5">
            <span class="text-sm font-semibold text-ocean-900">应付总额（到店支付）</span>
            <span class="font-serif text-2xl font-bold text-ocean-900">¥{{ formatMoney(receipt.total) }}</span>
          </div>
        </div>

        <div class="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button type="button" class="btn-outline flex-1" @click="copyItinerary">
            <BaseIcon :name="copied ? 'check' : 'copy'" :size="16" />
            复制完整行程单
          </button>
          <button type="button" class="btn-ocean flex-1" @click="ui.closeModal()">完成</button>
        </div>
      </div>
    </div>
  </div>
</template>
