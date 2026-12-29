<script setup lang="ts">
import { reactive, ref } from 'vue'
import { venues } from '@/data/hotel'
import { useUiStore } from '@/stores/ui'
import { addDaysISO, todayISO } from '@/utils/date'
import BaseIcon from './BaseIcon.vue'

const ui = useUiStore()

const form = reactive({
  eventName: '',
  contactName: '',
  phone: '',
  eventDate: addDaysISO(todayISO(), 14),
  attendees: 80,
  requirements: '',
})

const errors = reactive({ eventName: '', contactName: '', phone: '', eventDate: '', attendees: '' })
const selectedVenue = ref('')
const submittedNo = ref('')

const prefillVenue = (venueName: string) => {
  selectedVenue.value = venueName
  if (!form.eventName || form.eventName.endsWith('活动方案')) {
    form.eventName = venueName + '活动方案'
  }
  document.getElementById('event-name')?.focus()
  document.getElementById('event-inquiry')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  ui.pushToast(`已为你预选「${venueName}」，补充需求即可提交`, 'gold')
}

const submitEvent = () => {
  errors.eventName = form.eventName.trim().length >= 2 ? '' : '请填写活动名称（至少 2 个字）'
  errors.contactName = form.contactName.trim().length >= 2 ? '' : '请填写联系人称呼'
  errors.phone = /^1[3-9]\d{9}$/.test(form.phone.trim()) ? '' : '请输入 11 位有效手机号'
  errors.eventDate = form.eventDate && form.eventDate >= todayISO() ? '' : '请选择今天或之后的日期'
  errors.attendees = Number(form.attendees) >= 10 && Number(form.attendees) <= 1000 ? '' : '预计人数需在 10–1000 人之间'

  if (Object.values(errors).some(Boolean)) return

  submittedNo.value = `EV${Date.now().toString().slice(-8)}`
}

const resetEvent = () => {
  submittedNo.value = ''
  form.eventName = ''
  form.contactName = ''
  form.phone = ''
  form.requirements = ''
  selectedVenue.value = ''
}
</script>

<template>
  <section id="events" class="bg-white py-20 sm:py-28">
    <div class="shell">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end" v-reveal>
        <div class="max-w-xl">
          <span class="eyebrow">Meetings & Events · 宴会会务</span>
          <h2 class="section-title">海景会议与盛宴舞台</h2>
        </div>
        <p class="max-w-md text-sm leading-7 text-slate-600">
          无柱式宴会厅与海景董事会议室，搭配驻店活动策划与主厨定制菜单，见证每一场重要时刻。
        </p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <article
          v-for="(v, index) in venues"
          :key="v.name"
          v-reveal="index * 100"
          class="group overflow-hidden rounded-3xl border border-sand-200 bg-sand-50 shadow-soft"
        >
          <div class="relative h-64 overflow-hidden sm:h-72">
            <img :src="v.image" :alt="v.name" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div class="absolute inset-0 bg-gradient-to-t from-ocean-950/80 via-transparent to-transparent" />
            <div class="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-2 text-white">
              <h3 class="font-serif text-2xl font-semibold">{{ v.name }}</h3>
              <span class="rounded-full bg-champagne-400 px-3.5 py-1 text-xs font-semibold text-ocean-950">容纳 {{ v.capacity }}</span>
            </div>
          </div>
          <div class="p-6 sm:p-7">
            <p class="text-xs font-semibold tracking-wider text-champagne-700">{{ v.area }}</p>
            <p class="mt-2.5 text-sm leading-6 text-slate-600">{{ v.description }}</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <span v-for="l in v.layouts" :key="l" class="rounded-lg bg-white px-3 py-1.5 text-xs text-slate-600 ring-1 ring-sand-200">{{ l }}</span>
            </div>
            <div class="mt-6 flex justify-end">
              <button type="button" class="btn-outline !min-h-[44px] px-5 py-2 text-xs" @click="prefillVenue(v.name)">
                预约此场地
                <BaseIcon name="arrow-right" :size="14" />
              </button>
            </div>
          </div>
        </article>
      </div>

      <!-- 会务定制表单 -->
      <div id="event-inquiry" class="mt-12 overflow-hidden rounded-3xl border border-sand-200 bg-sand-50 shadow-soft" v-reveal>
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <div class="bg-ocean-900 p-7 text-white sm:p-10 lg:col-span-4">
            <span class="eyebrow eyebrow-light">Bespoke Events</span>
            <h3 class="mt-3 font-serif text-2xl font-semibold sm:text-3xl">定制专属会议与庆典方案</h3>
            <p class="mt-4 text-sm leading-7 text-white/70">
              告诉我们活动规模与偏好，宴会销售经理将在 2 个工作小时内回电，提供场地平面图、餐饮菜单与详细报价单。
            </p>
            <ul class="mt-8 space-y-4 text-sm text-white/85">
              <li class="flex items-center gap-3"><BaseIcon name="check-circle" :size="18" class="text-champagne-300" />免费提供 3D 场地摆台示意图</li>
              <li class="flex items-center gap-3"><BaseIcon name="check-circle" :size="18" class="text-champagne-300" />住店嘉宾客房协议价联动</li>
              <li class="flex items-center gap-3"><BaseIcon name="check-circle" :size="18" class="text-champagne-300" />茶歇、灯光与音响一站式打包</li>
            </ul>
            <div class="mt-10 rounded-2xl bg-white/10 p-4 text-xs text-white/75">
              会务专线：<a href="tel:+864001888999" class="font-semibold text-champagne-300 hover:underline">400-1888-999 转 3</a>
            </div>
          </div>

          <div class="p-6 sm:p-10 lg:col-span-8">
            <div v-if="submittedNo" class="flex h-full flex-col items-center justify-center py-8 text-center">
              <div class="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                <BaseIcon name="check-circle" :size="32" />
              </div>
              <h4 class="mt-4 font-serif text-2xl font-semibold text-ocean-900">会务需求已受理</h4>
              <p class="mt-2 text-sm text-slate-600">需求单号：{{ submittedNo }}</p>
              <p class="mt-3 max-w-md text-sm leading-6 text-slate-500">
                {{ form.contactName }}，我们已记录「{{ form.eventName }}」（{{ form.eventDate }} · 约 {{ form.attendees }} 人），宴会顾问稍后将致电 {{ form.phone }}。
              </p>
              <button type="button" class="btn-outline mt-7" @click="resetEvent">提交其他活动需求</button>
            </div>

            <form v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2" novalidate @submit.prevent="submitEvent">
              <div class="sm:col-span-2">
                <label for="event-name" class="field-label">活动名称 <span class="text-red-500">*</span></label>
                <input id="event-name" v-model="form.eventName" type="text" class="field-input bg-white" :class="{ 'field-input-error': errors.eventName }" placeholder="如：年度答谢晚宴 / 海边婚礼" @input="errors.eventName = ''" />
                <p v-if="errors.eventName" class="mt-1 text-xs text-red-600">{{ errors.eventName }}</p>
              </div>
              <div>
                <label for="event-contact" class="field-label">联系人 <span class="text-red-500">*</span></label>
                <input id="event-contact" v-model="form.contactName" type="text" class="field-input bg-white" :class="{ 'field-input-error': errors.contactName }" placeholder="您的姓名或称呼" @input="errors.contactName = ''" />
                <p v-if="errors.contactName" class="mt-1 text-xs text-red-600">{{ errors.contactName }}</p>
              </div>
              <div>
                <label for="event-phone" class="field-label">联系电话 <span class="text-red-500">*</span></label>
                <input id="event-phone" v-model="form.phone" type="tel" class="field-input bg-white" :class="{ 'field-input-error': errors.phone }" placeholder="11 位手机号码" @input="errors.phone = ''" />
                <p v-if="errors.phone" class="mt-1 text-xs text-red-600">{{ errors.phone }}</p>
              </div>
              <div>
                <label for="event-date" class="field-label">预计活动日期 <span class="text-red-500">*</span></label>
                <input id="event-date" v-model="form.eventDate" type="date" :min="todayISO()" class="field-input bg-white" />
                <p v-if="errors.eventDate" class="mt-1 text-xs text-red-600">{{ errors.eventDate }}</p>
              </div>
              <div>
                <label for="event-attendees" class="field-label">预计人数 <span class="text-red-500">*</span></label>
                <input id="event-attendees" v-model.number="form.attendees" type="number" min="10" max="1000" class="field-input bg-white" :class="{ 'field-input-error': errors.attendees }" />
                <p v-if="errors.attendees" class="mt-1 text-xs text-red-600">{{ errors.attendees }}</p>
              </div>
              <div class="sm:col-span-2">
                <label for="event-req" class="field-label">更多需求 <span class="font-normal text-slate-400">（选填）</span></label>
                <textarea id="event-req" v-model="form.requirements" rows="3" class="field-input resize-none bg-white py-3" placeholder="如：需要的桌数与菜系预算、舞台 LED 屏尺寸、是否安排海景欢迎酒会等" />
              </div>
              <div class="flex items-center justify-between sm:col-span-2">
                <span v-if="selectedVenue" class="text-xs font-medium text-champagne-700">已预选场地：{{ selectedVenue }}</span>
                <span v-else />
                <button type="submit" class="btn-ocean w-full sm:w-auto">提交会务需求</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
