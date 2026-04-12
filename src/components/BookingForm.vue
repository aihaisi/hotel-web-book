<script setup lang="ts">
import { ref } from 'vue'

const form = ref({
  name: '',
  phone: '',
  email: '',
  checkIn: '',
  checkOut: '',
  roomType: '',
  guests: '',
  notes: ''
})

const roomTypes = [
  { value: 'ocean-suite', label: '星澜海景套房' },
  { value: 'garden-room', label: '静谧庭院客房' },
  { value: 'pool-villa', label: '星光泳池别墅' },
  { value: 'executive-suite', label: '行政精选套房' }
]

const guestOptions = [
  { value: '1', label: '1 位宾客' },
  { value: '2', label: '2 位宾客' },
  { value: '3', label: '3 位宾客' },
  { value: '4', label: '4 位宾客' },
  { value: 'family', label: '家庭出行' }
]

const handleSubmit = () => {
  alert('预约请求已提交，我们的客服人员将尽快与您联系！')
  form.value = {
    name: '',
    phone: '',
    email: '',
    checkIn: '',
    checkOut: '',
    roomType: '',
    guests: '',
    notes: ''
  }
}
</script>

<template>
  <section id="booking" class="py-20 bg-gradient-to-br from-slate-50 to-blue-50">
    <div class="max-w-4xl mx-auto px-4">
      <h2 class="section-title">锁定您的理想行程</h2>
      <p class="section-subtitle">
        填写以下信息，我们的专属礼宾团队将在24小时内与您联系
      </p>
      
      <form @submit.prevent="handleSubmit" class="bg-white rounded-2xl shadow-2xl p-8 md:p-12">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">您的称呼 *</label>
            <input 
              v-model="form.name"
              type="text"
              required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="请输入您的姓名"
            />
          </div>
          
          <!-- Phone -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">联系电话 *</label>
            <input 
              v-model="form.phone"
              type="tel"
              required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="请输入手机号码"
            />
          </div>
          
          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">邮箱</label>
            <input 
              v-model="form.email"
              type="email"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="请输入电子邮箱"
            />
          </div>
          
          <!-- Room Type -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">房型偏好</label>
            <select 
              v-model="form.roomType"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
            >
              <option value="">请选择房型</option>
              <option v-for="room in roomTypes" :key="room.value" :value="room.value">
                {{ room.label }}
              </option>
            </select>
          </div>
          
          <!-- Check In -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">入住日期</label>
            <input 
              v-model="form.checkIn"
              type="date"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
          
          <!-- Check Out -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">退房日期</label>
            <input 
              v-model="form.checkOut"
              type="date"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
          
          <!-- Guests -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">入住人数</label>
            <select 
              v-model="form.guests"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
            >
              <option value="">请选择人数</option>
              <option v-for="opt in guestOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          
          <!-- Notes -->
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">备注</label>
            <textarea 
              v-model="form.notes"
              rows="3"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
              placeholder="如有特殊需求，请在此说明（如：无障碍设施、宠物同行等）"
            ></textarea>
          </div>
        </div>
        
        <div class="mt-8 text-center">
          <button type="submit" class="btn-primary text-lg">
            提交预约请求
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
