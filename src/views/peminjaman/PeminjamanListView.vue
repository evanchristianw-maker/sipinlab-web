<!-- src/views/peminjaman/PeminjamanListView.vue -->
<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { useConfirmStore } from '@/stores/confirm'
import { getPeminjaman, kembalikanPeminjaman } from '@/services/peminjamanService'
import { formatTanggal } from '@/utils/format'
import { pesanGalat } from '@/utils/errors'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()
const dialog = useConfirmStore()

const daftar = ref([])
const memuat = ref(false)
const galat = ref('')
const tabAktif = ref('dipinjam')
const kataKunci = ref('')
const memprosesId = ref(null)

const daftarTab = [
  { key: 'semua', label: 'Semua' },
  { key: 'dipinjam', label: 'Dipinjam' },
  { key: 'terlambat', label: 'Terlambat' },
  { key: 'dikembalikan', label: 'Dikembalikan' },
]

function ambilTanggalRencana(item) {
  return (
    item.tanggal_kembali_rencana ||
    item.tanggal_rencana_kembali ||
    item.rencana_tanggal_kembali ||
    item.rencana_kembali ||
    ''
  )
}

function hitungHariTerlambat(item) {
  if (item.status === 'dikembalikan') return 0
  const tglRencanaStr = ambilTanggalRencana(item)
  if (!tglRencanaStr) return 0

  const hariIni = new Date()
  hariIni.setHours(0, 0, 0, 0)

  const tglRencana = new Date(`${tglRencanaStr.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(tglRencana.getTime())) return 0

  const selisihMs = hariIni.getTime() - tglRencana.getTime()
  const selisihHari = Math.floor(selisihMs / 86400000)
  return selisihHari > 0 ? selisihHari : 0
}

function isTerlambat(item) {
  if (item.status === 'dikembalikan') return false
  if (item.status === 'terlambat' || item.is_terlambat) return true
  return hitungHariTerlambat(item) > 0
}

const daftarTersaring = computed(() => {
  const q = kataKunci.value.trim().toLowerCase()
  return daftar.value.filter((item) => {
    if (tabAktif.value === 'dipinjam' && item.status !== 'dipinjam') return false
    if (tabAktif.value === 'dikembalikan' && item.status !== 'dikembalikan') return false
    if (tabAktif.value === 'terlambat' && !isTerlambat(item)) return false

    if (!q) return true
    const nama = (item.nama_peminjam || item.peminjam || '').toLowerCase()
    const nim = (item.nim_peminjam || item.nim || '').toLowerCase()
    const kodeAlat = (item.alat?.kode || '').toLowerCase()
    const namaAlat = (item.alat?.nama || '').toLowerCase()
    const kodePjm = (item.kode || '').toLowerCase()
    return (
      nama.includes(q) ||
      nim.includes(q) ||
      kodeAlat.includes(q) ||
      namaAlat.includes(q) ||
      kodePjm.includes(q)
    )
  })
})

async function muatData() {
  memuat.value = true
  galat.value = ''
  try {
    const hasil = await getPeminjaman({ per_page: 200 })
    daftar.value = hasil.data ?? hasil ?? []
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    memuat.value = false
  }
}

async function prosesKembalikan(item) {
  const ok = await dialog.konfirmasi({
    judul: 'Konfirmasi Pengembalian',
    pesan: `Tandai peminjaman alat "${item.alat?.nama || '-'}" oleh ${item.nama_peminjam || item.peminjam} sudah dikembalikan?`,
    teksOk: 'Ya, Kembalikan',
  })
  if (!ok) return

  memprosesId.value = item.id
  try {
    const hasil = await kembalikanPeminjaman(item.id)
    toast.success(hasil.message || 'Alat berhasil dikembalikan dan stok dipulihkan.')
    await muatData()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    memprosesId.value = null
  }
}

function unduhCsv() {
  const rows = daftarTersaring.value
  if (!rows.length) {
    toast.error('Tidak ada data peminjaman pada tab aktif untuk diunduh.')
    return
  }

  const header = [
    'Kode Transaksi',
    'Nama Peminjam',
    'NIM',
    'Kode Alat',
    'Nama Alat',
    'Jumlah',
    'Tanggal Pinjam',
    'Rencana Kembali',
    'Terlambat (hari)',
    'Status',
  ]

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

  const isi = rows.map((item) => [
    item.kode || `PJM-${item.id}`,
    item.nama_peminjam || item.peminjam || '',
    item.nim_peminjam || item.nim || '',
    item.alat?.kode || '',
    item.alat?.nama || '',
    item.jumlah,
    (item.tanggal_pinjam || '').slice(0, 10),
    ambilTanggalRencana(item).slice(0, 10),
    hitungHariTerlambat(item),
    item.status === 'dikembalikan' ? 'Dikembalikan' : isTerlambat(item) ? 'Terlambat' : 'Dipinjam',
  ])

  const csvContent =
    '\uFEFF' +
    [header, ...isi]
      .map((baris) => baris.map(escapeCsv).join(','))
      .join('\r\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `peminjaman-${tabAktif.value}-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  toast.success(`Berkas CSV tab "${tabAktif.value}" berhasil diunduh.`)
}

onMounted(muatData)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Peminjaman</h1>
        <p>Pantau transaksi peminjaman dan proses pengembalian alat laboratorium.</p>
      </div>
      <div class="header-actions">
        <BaseButton type="button" variant="secondary" @click="unduhCsv">
          Unduh CSV
        </BaseButton>
        <BaseButton type="button" @click="router.push('/peminjaman/tambah')">
          + Catat Peminjaman
        </BaseButton>
      </div>
    </div>

    <AlertMessage :message="galat" />

    <div class="card">
      <div class="tabs-bar">
        <button
          v-for="t in daftarTab"
          :key="t.key"
          type="button"
          class="tab-btn"
          :class="{ active: tabAktif === t.key }"
          @click="tabAktif = t.key"
        >
          {{ t.label }}
        </button>
      </div>

      <div class="search-bar">
        <input
          v-model="kataKunci"
          type="search"
          class="search-input"
          placeholder="Cari nama peminjam, NIM, atau kode alat..."
        />
      </div>

      <div v-if="memuat" class="empty-state">Memuat data peminjaman...</div>
      <div v-else-if="!daftarTersaring.length" class="empty-state">
        Tidak ada transaksi peminjaman yang sesuai.
      </div>

      <div v-else class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>PEMINJAM</th>
              <th>ALAT</th>
              <th>JUMLAH</th>
              <th>TGL PINJAM</th>
              <th>RENCANA KEMBALI</th>
              <th>TERLAMBAT (HARI)</th>
              <th>STATUS</th>
              <th style="text-align: right">AKSI</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in daftarTersaring" :key="item.id">
              <td>
                <strong>{{ item.nama_peminjam || item.peminjam }}</strong>
                <div class="muted">{{ item.nim_peminjam || item.nim }}</div>
              </td>
              <td>
                <span class="badge-kode">{{ item.alat?.kode }}</span>
                <div>{{ item.alat?.nama }}</div>
              </td>
              <td>{{ item.jumlah }}</td>
              <td>{{ formatTanggal(item.tanggal_pinjam) }}</td>
              <td>{{ formatTanggal(ambilTanggalRencana(item)) }}</td>
              <td>
                <span v-if="hitungHariTerlambat(item) > 0" class="badge-telat">
                  {{ hitungHariTerlambat(item) }} hari
                </span>
                <span v-else class="muted">0 hari</span>
              </td>
              <td>
                <span
                  class="status-pill"
                  :class="item.status === 'dikembalikan' ? 'selesai' : isTerlambat(item) ? 'telat' : 'aktif'"
                >
                  {{ item.status === 'dikembalikan' ? 'Dikembalikan' : isTerlambat(item) ? 'Terlambat' : 'Dipinjam' }}
                </span>
              </td>
              <td>
                <div class="aksi-group">
                  <BaseButton
                    type="button"
                    variant="secondary"
                    @click="router.push(`/peminjaman/${item.id}/bukti`)"
                  >
                    Cetak bukti
                  </BaseButton>
                  <BaseButton
                    v-if="item.status !== 'dikembalikan'"
                    type="button"
                    :loading="memprosesId === item.id"
                    @click="prosesKembalikan(item)"
                  >
                    Kembalikan
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}
.tabs-bar {
  display: flex;
  gap: 20px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 16px;
}
.tab-btn {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 8px 4px 10px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
}
.tab-btn.active {
  color: #0f766e;
  border-bottom-color: #0f766e;
  font-weight: 600;
}
.search-bar {
  margin-bottom: 16px;
}
.search-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}
.table-wrap {
  overflow-x: auto;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
}
.data-table th {
  text-align: left;
  font-size: 0.75rem;
  color: #64748b;
  padding: 10px 12px;
  border-bottom: 1px solid #e2e8f0;
}
.data-table td {
  padding: 12px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}
.muted {
  color: #64748b;
  font-size: 0.85rem;
}
.badge-kode {
  display: inline-block;
  font-size: 0.75rem;
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
}
.badge-telat {
  display: inline-block;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}
.status-pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}
.status-pill.aktif {
  background: #eff6ff;
  color: #1d4ed8;
}
.status-pill.telat {
  background: #fef2f2;
  color: #b91c1c;
}
.status-pill.selesai {
  background: #ecfdf5;
  color: #047857;
}
.aksi-group {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.empty-state {
  text-align: center;
  padding: 28px;
  color: #64748b;
}
</style>