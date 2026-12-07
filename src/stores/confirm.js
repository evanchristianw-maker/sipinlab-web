    // src/stores/confirm.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

// Dipakai dari halaman mana pun:
//   const dialog = useConfirmStore()
//   if (!(await dialog.konfirmasi({ judul: 'Hapus?', bahaya: true }))) return
export const useConfirmStore = defineStore('confirm', () => {
  const terbuka = ref(false)
  const opsi = ref({ judul: '', pesan: '', teksOk: 'Ya', teksBatal: 'Batal', bahaya: false })
  let selesai = null

  function konfirmasi({ judul = 'Konfirmasi', pesan = '', teksOk = 'Ya', teksBatal = 'Batal', bahaya = false } = {}) {
    if (selesai) selesai(false) // tutup dialog sebelumnya bila masih terbuka
    opsi.value = { judul, pesan, teksOk, teksBatal, bahaya }
    terbuka.value = true
    return new Promise((resolve) => {
      selesai = resolve
    })
  }

  function jawab(hasil) {
    terbuka.value = false
    if (selesai) {
      selesai(hasil)
      selesai = null
    }
  }

  return { terbuka, opsi, konfirmasi, jawab }
})