// vite.config.js
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    VitePWA({
      // 'prompt' = tampilkan tawaran "Muat ulang" ketika ada versi baru
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'SIPINLAB – Peminjaman Alat Laboratorium',
        short_name: 'SIPINLAB',
        description: 'Sistem Informasi Peminjaman Alat Laboratorium',
        lang: 'id',
        start_url: '/',
        display: 'standalone',
        background_color: '#f4f6f8',
        theme_color: '#0e7c66',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          {
            name: 'Catat Peminjaman',
            short_name: 'Peminjaman',
            description: 'Buka halaman pencatatan peminjaman alat',
            url: '/peminjaman/tambah',
            icons: [
              { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            ],
          },
        ],
      },
      workbox: {
        // Semua aset hasil build disimpan di tembolok (precache)
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Rute SPA (/alat, /peminjaman, ...) tetap terbuka saat luring
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            // Khusus GET /api/kategori: tampilkan dari cache dulu, lalu perbarui di latar belakang
            urlPattern: ({ url, request }) =>
              url.pathname === '/api/kategori' && request.method === 'GET',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'sipinlab-kategori',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Permintaan GET ke API lainnya: coba jaringan dulu, bila gagal pakai tembolok
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/') && request.method === 'GET',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'sipinlab-api',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        // Ubah menjadi true bila ingin mencoba PWA saat "npm run dev"
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})