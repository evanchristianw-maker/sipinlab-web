// src/services/alatService.js
import api from './api'

// params: { search, kategori_id, kondisi, tersedia, page, per_page }
export async function getAlat(params = {}) {
  const { data } = await api.get('/alat', { params })
  return data // { data: [...], links: {...}, meta: {...} }
}

export async function getAlatById(id) {
  const { data } = await api.get(`/alat/${id}`)
  return data.data
}

export async function createAlat(payload) {
  const { data } = await api.post('/alat', payload)
  return data
}

export async function updateAlat(id, payload) {
  const { data } = await api.put(`/alat/${id}`, payload)
  return data
}

export async function deleteAlat(id) {
  const { data } = await api.delete(`/alat/${id}`)
  return data
}