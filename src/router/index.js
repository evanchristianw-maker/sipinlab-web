// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { title: 'Masuk', guestOnly: true },
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: 'Dasbor' },
      },
      {
        path: 'alat',
        name: 'alat',
        component: () => import('@/views/alat/AlatListView.vue'),
        meta: { title: 'Data Alat' },
      },
      {
        path: 'alat/tambah',
        name: 'alat-tambah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        meta: { title: 'Tambah Alat', requiresAdmin: true },
      },
      {
        path: 'alat/:id',
        name: 'alat-detail',
        component: () => import('@/views/alat/AlatDetailView.vue'),
        props: true,
        meta: { title: 'Detail Alat' },
      },
      {
        path: 'alat/:id/ubah',
        name: 'alat-ubah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        props: true,
        meta: { title: 'Ubah Alat', requiresAdmin: true },
      },
      {
        path: 'kategori',
        name: 'kategori',
        component: () => import('@/views/KategoriView.vue'),
        meta: { title: 'Kategori' },
      },
      {
        path: 'peminjaman',
        name: 'peminjaman',
        component: () => import('@/views/peminjaman/PeminjamanListView.vue'),
        meta: { title: 'Peminjaman' },
      },
      {
        path: 'peminjaman/tambah',
        name: 'peminjaman-tambah',
        component: () => import('@/views/peminjaman/PeminjamanFormView.vue'),
        meta: { title: 'Catat Peminjaman' },
      },
      {
        path: 'profil',
        name: 'profil',
        component: () => import('@/views/ProfilView.vue'),
        meta: { title: 'Profil Pengguna' },
      },
      {
        path: 'peminjaman/:id/bukti',
        name: 'peminjaman-bukti',
        component: () => import('@/views/peminjaman/PeminjamanBuktiView.vue'),
        meta: { title: 'Bukti Peminjaman' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  // 1. Belum masuk tetapi membuka halaman yang wajib autentikasi
  if (to.matched.some((record) => record.meta.requiresAuth) && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  // 2. Sudah masuk tetapi membuka halaman khusus tamu (/login)
  if (to.matched.some((record) => record.meta.guestOnly) && auth.isLoggedIn) {
    return { name: 'dashboard' }
  }

  // 3. Halaman khusus admin diakses oleh pengguna biasa
  if (to.matched.some((record) => record.meta.requiresAdmin) && !auth.isAdmin) {
    return { name: 'dashboard' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} — SIPINLAB` : 'SIPINLAB'
})

export default router