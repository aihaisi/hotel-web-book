<script setup lang="ts">
const scrollToBooking = () => {
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
}

const scrollToRooms = () => {
  document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section class="relative min-h-screen flex items-center justify-center overflow-hidden">
    <!-- Background Image -->
    <div class="absolute inset-0">
      <img 
        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80" 
        alt="星澜港湾酒店"
        class="w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60"></div>
    </div>
    
    <!-- Content -->
    <div class="relative z-10 text-center text-white px-4 max-w-5xl mx-auto">
      <h1 class="text-5xl md:text-7xl font-serif font-bold mb-6 tracking-wide animate-fade-in">
        星澜港湾酒店
      </h1>
      <p class="text-xl md:text-2xl text-white/90 mb-4 font-light tracking-widest">
        STARLAN HARBOR HOTEL
      </p>
      <p class="text-lg md:text-xl text-white/80 mb-12 max-w-2xl mx-auto">
        五星级海滨度假地 · 以海天为幕的极致居停体验
      </p>
      
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <button @click="scrollToBooking" class="btn-primary">
          立即预订
        </button>
        <button @click="scrollToRooms" class="btn-secondary bg-white/10 border-white/30 text-white hover:bg-white/20">
          探索客房套系
        </button>
      </div>
    </div>
    
    <!-- Scroll Indicator -->
    <div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
      <svg class="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
      </svg>
    </div>
  </section>
</template>

<style scoped>
@keyframes fade-in {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fade-in 1s ease-out;
}
</style>
