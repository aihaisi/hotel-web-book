<script setup lang="ts">
import { ref } from 'vue'

const email = ref('')
const isSubscribed = ref(false)

const handleSubscribe = () => {
  if (!email.value) {
    alert('请输入您的电子邮箱')
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    alert('请输入有效的电子邮箱格式')
    return
  }
  isSubscribed.value = true
  setTimeout(() => {
    isSubscribed.value = false
    email.value = ''
  }, 3000)
}
</script>

<template>
  <section class="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
    <div class="max-w-3xl mx-auto px-4 text-center">
      <h2 class="text-4xl md:text-5xl font-serif font-bold mb-4">
        订阅星澜港湾月度灵感
      </h2>
      <p class="text-white/80 text-lg mb-8">
        第一时间获取独家优惠、季节套餐与生活方式灵感
      </p>
      
      <div v-if="!isSubscribed" class="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
        <input 
          v-model="email"
          type="email"
          placeholder="请输入您的电子邮箱"
          class="flex-1 px-6 py-4 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400"
          @keyup.enter="handleSubscribe"
        />
        <button 
          @click="handleSubscribe"
          class="px-8 py-4 bg-gold-500 hover:bg-gold-400 text-gray-900 font-semibold rounded-lg transition-all duration-300 hover:shadow-lg"
        >
          成为订阅会员
        </button>
      </div>
      
      <div v-else class="bg-white/10 backdrop-blur-sm rounded-lg p-6 max-w-lg mx-auto">
        <span class="text-2xl mb-2 block">🎉</span>
        <p class="text-lg font-medium">感谢您的订阅！</p>
        <p class="text-white/80">我们已将确认邮件发送至您的邮箱。</p>
      </div>
      
      <p class="text-white/50 text-sm mt-6">
        订阅表示您同意我们的隐私政策。您可以随时取消订阅。
      </p>
    </div>
  </section>
</template>
