import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // OAuth callbacks and health checks must reach the server.
        navigateFallbackDenylist: [/^\/(api|health)(\/|\?|$)/],
      },
      devOptions: {
        // A development service worker caches stale chunks between UI iterations.
        // Production keeps the auto-updating offline shell.
        enabled: false
      },
      manifest: {
        name: 'AI Financial Consultant',
        short_name: 'AI Finance',
        description: 'German Financial & Tax Optimization',
        theme_color: '#0d1117',
        background_color: '#0d1117',
        display: 'standalone',
        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
  },
})
