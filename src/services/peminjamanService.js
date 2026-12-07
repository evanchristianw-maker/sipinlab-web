// src/services/peminjamanService.js
import api from './api'

export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}

export async function createPeminjaman(payload) {
  const { data } = await api.post('/peminjaman', payload)
  return data
}

export async function kembalikanPeminjaman(id) {
  const kandidat = [
    () => api.put(`/peminjaman/${id}/kembalikan`),
    () => api.patch(`/peminjaman/${id}/kembalikan`),
    () => api.patch(`/peminjaman/${id}/kembali`),
    () => api.post(`/peminjaman/${id}/pengembalian`),
    () => api.put(`/peminjaman/${id}/pengembalian`),
  ]

  let lastError
  for (const panggil of kandidat) {
    try {
      const { data } = await panggil()
      return data
    } catch (error) {
      lastError = error
      const status = error.response?.status
      if (status !== 404 && status !== 405) {
        throw error
      }
    }
  }
  throw lastError
}