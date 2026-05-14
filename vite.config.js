import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'https://apiservencare.zyloes.app', changeOrigin: true },
      '/uploads': { target: 'https://apiservencare.zyloes.app', changeOrigin: true },
      /* Realtime WS: client uses ws://localhost:5000 in dev (see src/lib/realtime.js) to avoid proxy ECONNABORTED noise */
    },
  },
})
