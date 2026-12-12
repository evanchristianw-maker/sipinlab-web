# SIPINLAB Web (Frontend)

Aplikasi web progresif (PWA) berbasis Vue 3 dan Vite untuk sistem informasi peminjaman peralatan laboratorium.

## Demo Produksi

- **Aplikasi Web (Frontend):** https://sipinlab-web.vercel.app
- **REST API (Backend):** https://sipinlab-api-one.vercel.app/api
- **Akun Uji Admin:** `admin@sipinlab.test` / `password`

## Cara Menjalankan di Komputer Lokal

1. Salin berkas konfigurasi lingkungan:
   ```bash
   cp .env.example .env
   ```
2. Sesuaikan `VITE_API_URL` pada berkas `.env` (arah ke API lokal `http://127.0.0.1:8000/api` atau produksi `https://sipinlab-api-one.vercel.app/api`).
3. Pasang dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
