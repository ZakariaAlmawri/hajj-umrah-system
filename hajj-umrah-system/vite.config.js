import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  
  // --- 👇 أضف هذا القسم الجديد ---
  server: {
    proxy: {
      // أي طلب يبدأ بـ /api سيتم توجيهه إلى الخادم الخلفي
      '/api': {
        target: 'http://localhost:5000', // عنوان خادم Flask
        changeOrigin: true,
        secure: false,
      },
    }
  }
})