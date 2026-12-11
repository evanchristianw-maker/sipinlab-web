// sipinlab-web/src/stores/auth.js
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as authService from '@/services/authService'

// Token juga disimpan di localStorage agar tetap ada setelah halaman dimuat ulang.
export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('sipinlab_token') || '')
  const user = ref(JSON.parse(localStorage.getItem('sipinlab_user') || 'null'))

  const isLoggedIn = computed(() => Boolean(token.value))
  const isAdmin = computed(() => user.value?.role === 'admin')

  const inisial = computed(() => {
    const nama = (user.value?.name || '').trim()
    if (!nama) return ''
    const bagian = nama.split(/\s+/).filter(Boolean)
    if (bagian.length >= 2) {
      return (bagian[0][0] + bagian[1][0]).toUpperCase()
    }
    return nama.slice(0, 2).toUpperCase()
  })

  async function login(email, password) {
    const hasil = await authService.login(email, password)
    token.value = hasil.token
    user.value = hasil.user
    localStorage.setItem('sipinlab_token', hasil.token)
    localStorage.setItem('sipinlab_user', JSON.stringify(hasil.user))
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      // Sesi lokal tetap dihapus meskipun permintaan ke server gagal
      token.value = ''
      user.value = null
      localStorage.removeItem('sipinlab_token')
      localStorage.removeItem('sipinlab_user')
      if ('caches' in window) {
        await caches.delete('sipinlab-api')
      }
    }
  }

  return { token, user, isLoggedIn, isAdmin, inisial, login, logout }
})