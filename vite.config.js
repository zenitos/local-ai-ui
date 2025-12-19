import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react()
    , tailwindcss()
  ],
  server: {
    proxy: {
      '/chat': {
        target: 'http://localhost:8080/api/ai', // Points to your Spring Boot App
        changeOrigin: true,
        secure: false,
      },
      // ADD THIS: Proxy API requests (uploads)
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
