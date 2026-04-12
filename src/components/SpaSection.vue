<script setup lang="ts">
const spaServices = [
  {
    name: '海盐能量理疗',
    description: '源自死海的海盐精华，配合专业按摩技法，深层净化肌肤，唤醒身心活力',
    duration: '90 分钟',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80',
    benefits: ['深层清洁', '排毒养颜', '舒缓肌肉']
  },
  {
    name: '星光沐浴仪式',
    description: '在私密的露天浴池中，仰望星空，感受精油与花瓣的温柔呵护',
    duration: '120 分钟',
    image: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600&q=80',
    benefits: ['浪漫体验', '放松身心', '焕新肌肤']
  },
  {
    name: '海藻全身护理',
    description: '甄选深海藻类精华，配合温热石疗，重塑身体线条，焕发健康光泽',
    duration: '150 分钟',
    image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&q=80',
    benefits: ['紧致肌肤', '塑形护理', '深层滋养']
  }
]
</script>

<template>
  <section class="py-20 bg-gradient-to-b from-primary-50 to-white">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title">沉浸式疗愈，唤醒感官</h2>
      <p class="section-subtitle">
        源自海洋与自然的馈赠，为您打造身心平衡的极致水疗体验
      </p>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div 
          v-for="spa in spaServices" 
          :key="spa.name"
          class="group card-hover bg-white rounded-2xl overflow-hidden shadow-lg"
        >
          <div class="relative overflow-hidden h-48">
            <img 
              :src="spa.image" 
              :alt="spa.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full">
              <span class="text-primary-700 font-medium">{{ spa.duration }}</span>
            </div>
          </div>
          
          <div class="p-6">
            <h3 class="text-xl font-serif font-semibold mb-2 text-gray-900">{{ spa.name }}</h3>
            <p class="text-gray-600 text-sm mb-4">{{ spa.description }}</p>
            
            <div class="flex flex-wrap gap-2 pb-4 border-b border-gray-100">
              <span 
                v-for="benefit in spa.benefits" 
                :key="benefit"
                class="px-3 py-1 bg-primary-50 text-primary-700 text-xs rounded-full"
              >
                {{ benefit }}
              </span>
            </div>
            
            <div class="mt-4">
              <button class="w-full btn-secondary text-sm py-3">
                立即预约
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
