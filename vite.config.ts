import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), svgr()],
  server: {
    // QA sur appareil réel via un tunnel ngrok : lancer avec VITE_API_URL=/api
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app'],
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        // Même origine côté navigateur : on retire Origin pour ne pas déclencher le CORS de Spring
        configure: proxy => proxy.on('proxyReq', proxyReq => proxyReq.removeHeader('origin')),
      },
    },
  },
})
