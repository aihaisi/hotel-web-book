<script setup lang="ts">
import { ref } from 'vue'

const faqs = [
  {
    question: '酒店提供免费Wi-Fi吗？',
    answer: '是的，酒店全区域提供高速免费Wi-Fi，客房内配备千兆光纤接入，会议中心配备专业会议网络，满足您的商务需求。'
  },
  {
    question: '入住和退房时间分别是几点？',
    answer: '标准入住时间为下午15:00，退房时间为中午12:00。如需提前入住或延迟退房，请提前联系礼宾部，我们将尽量为您安排。'
  },
  {
    question: '酒店允许携带宠物吗？',
    answer: '酒店部分客房支持携带宠物入住，需提前预约并支付宠物清洁费。具体政策请咨询礼宾部：400-1888-999'
  },
  {
    question: '酒店提供接送机服务吗？',
    answer: '是的，酒店提供付费接送机服务。豪华轿车接送，请提前24小时预约。如需预约，请致电礼宾部或通过预订表单告知。'
  },
  {
    question: '酒店有停车场吗？停车费用是多少？',
    answer: '酒店设有地下停车场，提供300+车位。住客享受免费停车服务。停车场配备电动车充电桩（需预约使用）。'
  },
  {
    question: '可以开具增值税发票吗？',
    answer: '当然可以。请在退房时向前台提出开票需求，或联系财务部。我们可开具增值税普通发票或专用发票（需提供企业资质）。'
  }
]

const openIndex = ref<number | null>(null)

const toggleFaq = (index: number) => {
  openIndex.value = openIndex.value === index ? null : index
}
</script>

<template>
  <section class="py-20 bg-white">
    <div class="max-w-3xl mx-auto px-4">
      <h2 class="section-title">行前信息，轻松掌握</h2>
      <p class="section-subtitle">
        常见问题解答，如有更多疑问请联系我们
      </p>
      
      <div class="space-y-4">
        <div 
          v-for="(faq, index) in faqs" 
          :key="index"
          class="border border-gray-200 rounded-xl overflow-hidden"
        >
          <button 
            @click="toggleFaq(index)"
            class="w-full px-6 py-4 text-left flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
          >
            <span class="font-medium text-gray-900 pr-4">{{ faq.question }}</span>
            <span 
              class="text-primary-600 transition-transform duration-300 flex-shrink-0"
              :class="openIndex === index ? 'rotate-180' : ''"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </span>
          </button>
          
          <div 
            class="overflow-hidden transition-all duration-300"
            :class="openIndex === index ? 'max-h-96' : 'max-h-0'"
          >
            <div class="px-6 py-4 bg-gray-50 text-gray-600 leading-relaxed">
              {{ faq.answer }}
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-12 text-center">
        <p class="text-gray-600 mb-4">还有其他问题？</p>
        <a href="tel:+864001888999" class="btn-primary inline-block">
          联系礼宾团队
        </a>
      </div>
    </div>
  </section>
</template>
