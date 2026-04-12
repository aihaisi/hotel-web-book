<script setup lang="ts">
import { ref } from 'vue'

const eventForm = ref({
  eventName: '',
  eventDate: '',
  attendees: '',
  requirements: ''
})

const handleEventSubmit = () => {
  alert('会务需求已提交，我们的活动策划团队将在24小时内与您联系！')
  eventForm.value = {
    eventName: '',
    eventDate: '',
    attendees: '',
    requirements: ''
  }
}

const venues = [
  {
    name: '星澜宴会厅',
    capacity: '500人',
    description: '无柱式大宴会厅，8米层高，配备专业灯光音响系统，适合大型婚宴与企业活动',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&q=80'
  },
  {
    name: '海崖董事会议室',
    capacity: '30人',
    description: '私人董事会议室，180度海景，配备视频会议系统与同声传译设备',
    image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=600&q=80'
  }
]
</script>

<template>
  <section class="py-20 bg-white">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title">海景会议与盛宴舞台</h2>
      <p class="section-subtitle">
        两处格调非凡的会议空间，见证每一场重要时刻
      </p>
      
      <!-- Venues -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div 
          v-for="venue in venues" 
          :key="venue.name"
          class="group card-hover bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100"
        >
          <div class="relative overflow-hidden h-64">
            <img 
              :src="venue.image" 
              :alt="venue.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            <div class="absolute bottom-4 left-4 right-4">
              <span class="bg-gold-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                {{ venue.capacity }}
              </span>
            </div>
          </div>
          
          <div class="p-6">
            <h3 class="text-xl font-serif font-semibold mb-2 text-gray-900">{{ venue.name }}</h3>
            <p class="text-gray-600 text-sm mb-4">{{ venue.description }}</p>
            <button class="text-primary-600 hover:text-primary-700 font-medium text-sm transition-colors">
              预约会务顾问 →
            </button>
          </div>
        </div>
      </div>
      
      <!-- Custom Event Form -->
      <div class="max-w-3xl mx-auto bg-gradient-to-br from-slate-50 to-primary-50 rounded-2xl p-8 md:p-12">
        <h3 class="text-2xl font-serif font-semibold mb-6 text-center text-gray-900">定制会议与庆典方案</h3>
        
        <form @submit.prevent="handleEventSubmit" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">活动名称 *</label>
            <input 
              v-model="eventForm.eventName"
              type="text"
              required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
              placeholder="请输入活动名称"
            />
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">预计日期</label>
              <input 
                v-model="eventForm.eventDate"
                type="date"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">预计人数 *</label>
              <input 
                v-model="eventForm.attendees"
                type="number"
                required
                min="1"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
                placeholder="请输入预计人数"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">更多需求</label>
            <textarea 
              v-model="eventForm.requirements"
              rows="3"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none bg-white"
              placeholder="请描述您的活动需求，如场地布置、餐饮偏好、特殊设备等"
            ></textarea>
          </div>
          
          <div class="text-center">
            <button type="submit" class="btn-primary">
              提交会务需求
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
