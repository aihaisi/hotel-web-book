<script setup lang="ts">
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const scrollToBooking = () => {
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
}

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="bg-slate-900 text-white pt-16 pb-8">
    <div class="max-w-7xl mx-auto px-4">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
        <!-- Brand -->
        <div>
          <h3 class="text-2xl font-serif font-bold mb-4">星澜港湾酒店</h3>
          <p class="text-white/60 text-sm mb-4 leading-relaxed">
            STARLAN HARBOR HOTEL<br />
            五星级海滨度假地<br />
            以海天为幕的极致居停体验
          </p>
          <div class="flex gap-4">
            <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
              <span>📱</span>
            </a>
            <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
              <span>📧</span>
            </a>
            <a href="#" class="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
              <span>📍</span>
            </a>
          </div>
        </div>
        
        <!-- Quick Links -->
        <div>
          <h4 class="font-semibold mb-4 text-lg">快速链接</h4>
          <ul class="space-y-3">
            <li><a href="#rooms" class="text-white/60 hover:text-white transition-colors">客房套系</a></li>
            <li><a href="#" class="text-white/60 hover:text-white transition-colors">餐饮美食</a></li>
            <li><a href="#" class="text-white/60 hover:text-white transition-colors">水疗养生</a></li>
            <li><a href="#" class="text-white/60 hover:text-white transition-colors">会议宴会</a></li>
            <li><a href="#" class="text-white/60 hover:text-white transition-colors">会员计划</a></li>
          </ul>
        </div>
        
        <!-- Contact -->
        <div>
          <h4 class="font-semibold mb-4 text-lg">联系我们</h4>
          <ul class="space-y-3 text-white/60">
            <li class="flex items-start gap-2">
              <span>📍</span>
              <span>星澜市海湾区星澜大道188号</span>
            </li>
            <li class="flex items-center gap-2">
              <span>📞</span>
              <a href="tel:+864001888999" class="hover:text-white transition-colors">400-1888-999</a>
            </li>
            <li class="flex items-center gap-2">
              <span>📧</span>
              <a href="mailto:concierge@starlanharbor.com" class="hover:text-white transition-colors">concierge@starlanharbor.com</a>
            </li>
          </ul>
        </div>
        
        <!-- Concierge -->
        <div>
          <h4 class="font-semibold mb-4 text-lg">专属礼宾协助</h4>
          <p class="text-white/60 text-sm mb-4">
            我们的礼宾团队24小时在线，随时为您服务
          </p>
          <a 
            href="tel:+864001888999" 
            class="inline-block px-6 py-3 bg-primary-500 hover:bg-primary-400 text-white font-medium rounded-lg transition-colors"
          >
            联系礼宾团队
          </a>
        </div>
      </div>
      
      <!-- Bottom -->
      <div class="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p class="text-white/40 text-sm">
          © {{ currentYear }} 星澜港湾酒店 STARLAN HARBOR HOTEL. 保留所有权利.
        </p>
        <div class="flex gap-6 text-sm">
          <a href="#" class="text-white/40 hover:text-white transition-colors">隐私政策</a>
          <a href="#" class="text-white/40 hover:text-white transition-colors">服务条款</a>
          <a href="#" class="text-white/40 hover:text-white transition-colors">网站地图</a>
        </div>
      </div>
      
      <!-- Back to Top -->
      <button 
        @click="scrollToTop"
        class="fixed bottom-8 right-8 w-12 h-12 bg-primary-500 hover:bg-primary-400 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110"
        title="返回顶部"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
        </svg>
      </button>
    </div>
  </footer>
</template>
