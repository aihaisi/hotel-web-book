<script setup lang="ts">
const rooms = [
  {
    name: '星澜海景套房',
    description: '180度无敌海景落地窗，私人阳光露台，配备全景按摩浴缸',
    price: '¥3,880',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
    features: ['海景落地窗', '私人露台', '按摩浴缸', '管家服务']
  },
  {
    name: '静谧庭院客房',
    description: '独享私人庭院，静谧竹林景观，禅意空间设计',
    price: '¥2,280',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
    features: ['私人庭院', '竹林景观', '禅意设计', '双人浴缸']
  },
  {
    name: '星光泳池别墅',
    description: '独栋别墅配置，私人无边泳池，星空露台晚餐专属区',
    price: '¥8,880',
    image: 'https://images.unsplash.com/photo-1602002418816-5c0aeef426aa?w=800&q=80',
    features: ['独立别墅', '私人泳池', '星空露台', '专属管家']
  },
  {
    name: '行政精选套房',
    description: '商务精英首选，独立办公空间，行政酒廊无限畅饮',
    price: '¥4,580',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80',
    features: ['商务办公区', '行政酒廊', '高速网络', '会议室使用']
  }
]
</script>

<template>
  <section id="rooms" class="py-20 bg-white">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title">以海天为幕的居停体验</h2>
      <p class="section-subtitle">
        四种精心设计的房型，为您呈现不同风格的滨海栖居美学
      </p>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div 
          v-for="room in rooms" 
          :key="room.name"
          class="group card-hover bg-white rounded-2xl overflow-hidden shadow-lg"
        >
          <div class="relative overflow-hidden h-64">
            <img 
              :src="room.image" 
              :alt="room.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div class="absolute bottom-4 left-4 right-4">
              <span class="text-gold-400 font-semibold text-lg">{{ room.price }}/晚</span>
            </div>
          </div>
          
          <div class="p-6">
            <h3 class="text-xl font-serif font-semibold mb-2 text-gray-900">{{ room.name }}</h3>
            <p class="text-gray-600 text-sm mb-4">{{ room.description }}</p>
            
            <div class="flex flex-wrap gap-2">
              <span 
                v-for="feature in room.features" 
                :key="feature"
                class="px-3 py-1 bg-primary-50 text-primary-700 text-xs rounded-full"
              >
                {{ feature }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
