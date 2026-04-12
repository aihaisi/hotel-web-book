<script setup lang="ts">
const transport = [
  {
    icon: '✈️',
    title: '距机场',
    description: '酒店提供免费接送机服务，车程约45分钟',
    detail: '预约接送请致电礼宾部'
  },
  {
    icon: '🚄',
    title: '距高铁站',
    description: '星澜海湾站，酒店免费班车每30分钟一班',
    detail: '车程约20分钟'
  },
  {
    icon: '🚗',
    title: '自驾导航',
    description: '导航搜索"星澜港湾酒店"，提供免费停车服务',
    detail: '地下停车场 300+ 车位'
  }
]
</script>

<template>
  <section class="py-20 bg-white">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title">星澜海湾 · 便捷抵达</h2>
      <p class="section-subtitle">
        位于星澜海湾核心位置，海陆空交通全覆盖
      </p>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <!-- Map Placeholder -->
        <div class="relative h-[400px] rounded-2xl overflow-hidden shadow-2xl">
          <img 
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80" 
            alt="酒店位置"
            class="w-full h-full object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8">
            <div class="text-white">
              <h3 class="text-2xl font-serif font-semibold mb-2">星澜港湾酒店</h3>
              <p class="text-white/80">星澜市海湾区星澜大道188号</p>
            </div>
          </div>
        </div>
        
        <!-- Transport Info -->
        <div class="space-y-6">
          <div 
            v-for="item in transport" 
            :key="item.title"
            class="flex items-start gap-4 p-6 bg-gradient-to-r from-primary-50 to-transparent rounded-xl border-l-4 border-primary-500"
          >
            <span class="text-3xl">{{ item.icon }}</span>
            <div>
              <h4 class="font-semibold text-lg text-gray-900 mb-1">{{ item.title }}</h4>
              <p class="text-gray-600 text-sm mb-1">{{ item.description }}</p>
              <p class="text-primary-600 text-sm font-medium">{{ item.detail }}</p>
            </div>
          </div>
          
          <div class="bg-slate-100 rounded-xl p-6 mt-8">
            <h4 class="font-semibold text-gray-900 mb-3">酒店地址</h4>
            <p class="text-gray-600 mb-4">星澜市海湾区星澜大道188号</p>
            <div class="flex gap-4">
              <a href="tel:+864001888999" class="text-primary-600 hover:text-primary-700 font-medium">
                📞 400-1888-999
              </a>
              <span class="text-gray-300">|</span>
              <span class="text-gray-600">礼宾24小时在线</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
