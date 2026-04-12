<script setup lang="ts">
const images = [
  {
    src: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
    alt: '酒店大堂',
    span: 'col-span-1 row-span-2'
  },
  {
    src: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80',
    alt: '海景客房',
    span: 'col-span-1 row-span-1'
  },
  {
    src: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
    alt: '无边泳池',
    span: 'col-span-1 row-span-1'
  },
  {
    src: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
    alt: '水疗中心',
    span: 'col-span-1 row-span-1'
  },
  {
    src: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80',
    alt: '私人海滩',
    span: 'col-span-1 row-span-1'
  }
]
</script>

<template>
  <section class="py-20 bg-slate-900">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="section-title text-white">光影流淌的酒店日常</h2>
      <p class="section-subtitle text-white/70">
        每一处空间都是风景，每一刻时光都值得珍藏
      </p>
      
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
        <div 
          v-for="(image, index) in images" 
          :key="index"
          :class="[
            'relative overflow-hidden rounded-xl group cursor-pointer',
            index === 0 ? 'md:row-span-2' : ''
          ]"
        >
          <img 
            :src="image.src" 
            :alt="image.alt"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <span class="text-white font-medium">{{ image.alt }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
