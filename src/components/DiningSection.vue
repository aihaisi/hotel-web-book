<script setup lang="ts">
const restaurants = [
  {
    name: '星海法餐厅',
    description: '主厨源自巴黎米其林三星餐厅，甄选当季食材，呈献地道法式美馔',
    hours: '18:00 - 22:00',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
    tags: ['法式料理', '精致餐饮', '酒窖典藏']
  },
  {
    name: '澜湾日出早餐厅',
    description: '270度海景落地窗，环球自助早餐，唤醒每一个清晨',
    hours: '06:30 - 10:30',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    tags: ['自助早餐', '海景餐厅', '有机食材']
  },
  {
    name: '云端天际酒吧',
    description: '位于酒店顶层，俯瞰整片海岸线，精选威士忌与特调鸡尾酒',
    hours: '20:00 - 02:00',
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
    tags: ['天际酒吧', '星空夜景', '特调饮品']
  }
]

const scrollToBooking = () => {
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section class="py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title text-white">来自海岸的味蕾邀约</h2>
      <p class="section-subtitle text-white/70">
        三处风格各异的餐饮空间，演绎从晨曦到星夜的美食美学
      </p>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div 
          v-for="restaurant in restaurants" 
          :key="restaurant.name"
          class="group card-hover bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10"
        >
          <div class="relative overflow-hidden h-56">
            <img 
              :src="restaurant.image" 
              :alt="restaurant.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent"></div>
          </div>
          
          <div class="p-6">
            <h3 class="text-xl font-serif font-semibold mb-2">{{ restaurant.name }}</h3>
            <p class="text-white/70 text-sm mb-4">{{ restaurant.description }}</p>
            
            <div class="flex items-center justify-between mb-4">
              <div class="flex flex-wrap gap-2">
                <span 
                  v-for="tag in restaurant.tags" 
                  :key="tag"
                  class="px-3 py-1 bg-gold-500/20 text-gold-400 text-xs rounded-full"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
            
            <div class="flex items-center justify-between">
              <span class="text-white/60 text-sm">营业时间：{{ restaurant.hours }}</span>
              <button @click="scrollToBooking" class="text-gold-400 hover:text-gold-300 text-sm font-medium transition-colors">
                预约品鉴 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
