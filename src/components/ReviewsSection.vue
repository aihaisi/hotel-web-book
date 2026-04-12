<script setup lang="ts">
const reviews = [
  {
    name: '林女士',
    type: '蜜月旅行',
    rating: 5,
    content: '完美的蜜月体验！海景套房的无敌日出，管家服务的细致入微，每一个细节都让我们感动。感谢星澜港湾给了我们最浪漫的回忆。',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
    date: '2026年3月'
  },
  {
    name: '陈先生',
    type: '商务出差',
    rating: 5,
    content: '作为商务出行，行政套房的设施非常完善。高速网络、视频会议设备一应俱全。退房时还收到贴心的离线礼物，印象深刻！',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    date: '2026年2月'
  },
  {
    name: '王女士',
    type: '家庭度假',
    rating: 5,
    content: '带孩子来度假，选了庭院客房，孩子特别喜欢那个私密小院。水疗中心的孩子项目也超赞，全家人都彻底放松了。下次还会再来！',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
    date: '2026年2月'
  }
]
</script>

<template>
  <section class="py-20 bg-gradient-to-b from-slate-50 to-white">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title">倾听旅者的真实声音</h2>
      <p class="section-subtitle">
        来自真实住客的评价，每一份认可都是我们前进的动力
      </p>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div 
          v-for="review in reviews" 
          :key="review.name"
          class="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 card-hover"
        >
          <!-- Rating -->
          <div class="flex gap-1 mb-4">
            <span 
              v-for="i in 5" 
              :key="i"
              :class="i <= review.rating ? 'text-gold-400' : 'text-gray-300'"
              class="text-xl"
            >
              ★
            </span>
          </div>
          
          <!-- Content -->
          <p class="text-gray-700 mb-6 leading-relaxed">"{{ review.content }}"</p>
          
          <!-- Author -->
          <div class="flex items-center gap-4 pt-4 border-t border-gray-100">
            <img 
              :src="review.avatar" 
              :alt="review.name"
              class="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h4 class="font-semibold text-gray-900">{{ review.name }}</h4>
              <p class="text-sm text-gray-500">{{ review.type }} · {{ review.date }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Stats -->
      <div class="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        <div>
          <div class="text-4xl font-serif font-bold text-primary-600 mb-2">4.9</div>
          <div class="text-gray-600">平均评分</div>
        </div>
        <div>
          <div class="text-4xl font-serif font-bold text-primary-600 mb-2">2,580+</div>
          <div class="text-gray-600">满意住客</div>
        </div>
        <div>
          <div class="text-4xl font-serif font-bold text-primary-600 mb-2">98%</div>
          <div class="text-gray-600">推荐率</div>
        </div>
        <div>
          <div class="text-4xl font-serif font-bold text-primary-600 mb-2">5年</div>
          <div class="text-gray-600">品质坚守</div>
        </div>
      </div>
    </div>
  </section>
</template>
