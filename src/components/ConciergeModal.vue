<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import { addDaysISO, todayISO } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const props = defineProps<{
  service: string
  kind: 'dining' | 'spa'
}>()

const ui = useUiStore()

const form = reactive({
  name: '',
  phone: '',
  date: addDaysISO(todayISO(), 2),
  time: props.kind === 'dining' ? '19:00' : '15:00',
  guests: 2,
  notes: '',
})

const errors = reactive({ name: '', phone: '', date: '' })
const done = ref(false)
const ticketNo = ref('')

const timeOptions = props.kind === 'dining' ? ['11:30', '12:30', '18:00', '19:00', '20:00'] : ['10:00', '13:00', '15:00', '17:00', '19:30']

const submit = () => {
  errors.name = form.name.trim().length >= 2 ? '' : '请填写称呼（至少 2 个字）'
  errors.phone = /^1[3-9]\d{9}$/.test(form.phone.trim()) ? '' : '请输入 11 位有效手机号'
  errors.date = form.date && form.date >= todayISO() ? '' : '请选择今天或之后的日期'
  if (errors.name || errors.phone || errors.date) return

  ticketNo.value = `${props.kind === 'dining' ? 'D' : 'S'}${Date.now().toString().slice(-8)}`
  done.value = true
}
</script>

<template>
  <div class="fixed inset-0 z-[85] flex items-center justify-center bg-ocean-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" :aria-label="`${service}预约`" @click.self="ui.closeModal()">
    <div class="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-sand-50 p-6 shadow-2xl sm:p-8">
      <div class="flex items-start justify-between">
        <div>
          <span class="eyebrow">{{ kind === 'dining' ? 'Dining Reservation' : 'Spa Reservation' }}</span>
          <h3 class="mt-2 font-serif text-2xl font-semibold text-ocean-900">{{ service }}</h3>
          <p class="mt-1 text-xs text-slate-500">{{ kind === 'dining' ? '礼宾部将为你预留观景席位并确认特殊饮食需求' : '水疗中心将为你预留独立理疗室与专属理疗师' }}</p>
        </div>
        <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full bg-sand-200/70 text-slate-600 hover:bg-sand-200" aria-label="关闭" @click="ui.closeModal()">
          <BaseIcon name="close" :size="18" />
        </button>
      </div>

      <div v-if="done" class="py-8 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
          <BaseIcon name="check-circle" :size="32" />
        </div>
        <h4 class="mt-4 font-serif text-xl font-semibold text-ocean-900">预约登记成功</h4>
        <p class="mt-2 text-sm text-slate-600">{{ service }} · {{ form.date }} {{ form.time }}</p>
        <p class="mt-1 text-xs text-slate-500">{{ form.name }} · {{ form.phone }} · {{ form.guests }} 位 · 受理编号 {{ ticketNo }}</p>
        <button type="button" class="btn-ocean mt-7 w-full" @click="ui.closeModal()">好的</button>
      </div>

      <form v-else class="mt-6 space-y-4" novalidate @submit.prevent="submit">
        <div>
          <label class="field-label">您的称呼 <span class="text-red-500">*</span></label>
          <input v-model="form.name" type="text" class="field-input" :class="{ 'field-input-error': errors.name }" placeholder="如：陈先生" @input="errors.name = ''" />
          <p v-if="errors.name" class="mt-1 text-xs text-red-600">{{ errors.name }}</p>
        </div>
        <div>
          <label class="field-label">联系电话 <span class="text-red-500">*</span></label>
          <input v-model="form.phone" type="tel" class="field-input" :class="{ 'field-input-error': errors.phone }" placeholder="11 位手机号码" @input="errors.phone = ''" />
          <p v-if="errors.phone" class="mt-1 text-xs text-red-600">{{ errors.phone }}</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">预约日期</label>
            <input v-model="form.date" type="date" :min="todayISO()" class="field-input text-sm" />
          </div>
          <div>
            <label class="field-label">时间段</label>
            <select v-model="form.time" class="field-input text-sm">
              <option v-for="t in timeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
        </div>
        <div>
          <label class="field-label">{{ kind === 'dining' ? '用餐人数' : '体验人数' }}</label>
          <select v-model.number="form.guests" class="field-input">
            <option v-for="n in [1, 2, 3, 4, 6, 8]" :key="n" :value="n">{{ n }} 位</option>
          </select>
        </div>
        <div>
          <label class="field-label">备注需求 <span class="font-normal text-slate-400">（选填）</span></label>
          <textarea v-model="form.notes" rows="2" class="field-input resize-none py-2.5" :placeholder="kind === 'dining' ? '如：纪念日靠窗位、忌口食材' : '如：偏好女理疗师、力度偏轻'" />
        </div>
        <p v-if="errors.date" class="text-xs text-red-600">{{ errors.date }}</p>
        <button type="submit" class="btn-ocean w-full">提交礼宾预约</button>
      </form>
    </div>
  </div>
</template>
