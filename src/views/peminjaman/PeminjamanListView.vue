<!-- src/views/peminjaman/PeminjamanListView.vue -->
<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { useConfirmStore } from '@/stores/confirm'
import { getPeminjaman, kembalikanPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()
const dialog = useConfirmStore()

const daftarPeminjaman = ref([])
const meta = ref({ current_page: 1, last_page: 1, total: 0 })
const loading = ref(false)
const galat = ref('')

// Status loading per baris berdasarkan ID peminjaman
const prosesKembali = reactive({})

const tabStatus = [
  { value: '', label: 'Semua' },
  { value: 'dipinjam', label: 'Dipinjam' },
  { value: 'terlambat', label: 'Terlambat' },
  { value: 'dikembalikan', label: 'Dikembalikan' },
]

const filter = reactive({
  status: '',
  search: '',
  page: 1,
})

async function muatPeminjaman() {
  loading.value = true
  galat.value = ''
  try {
    const hasil = await getPeminjaman({ ...filter, per_page: 10 })
    daftarPeminjaman.value = hasil.data ?? []
    meta.value = hasil.meta ?? { current_page: 1, last_page: 1, total: daftarPeminjaman.value.length }
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihTab(status) {
  filter.status = status
  filter.page = 1
  muatPeminjaman()
}

let penunda
watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)
    penunda = setTimeout(() => {
      filter.page = 1
      muatPeminjaman()
    }, 400)
  },
)

function gantiHalaman(halaman) {
  filter.page = halaman
  muatPeminjaman()
}

async function prosesPengembalian(item) {
  const namaPeminjam = item.nama_peminjam || item.peminjam || '-'
  const namaAlat = item.alat?.nama || 'alat ini'

  const ya = await dialog.konfirmasi({
    judul: 'Konfirmasi Pengembalian',
    pesan: `Catat pengembalian "${namaAlat}" oleh ${namaPeminjam}? Stok alat akan bertambah otomatis.`,
    teksOk: 'Kembalikan',
  })
  if (!ya) return

  prosesKembali[item.id] = true
  try {
    const hasil = await kembalikanPeminjaman(item.id)
    toast.success(hasil.message || 'Pengembalian berhasil dicatat.')
    muatPeminjaman()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    delete prosesKembali[item.id]
  }
}

onMounted(muatPeminjaman)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Peminjaman</h1>
        <p>Pantau transaksi peminjaman dan proses pengembalian alat laboratorium.</p>
      </div>
      <BaseButton @click="router.push('/peminjaman/tambah')">
        <AppIcon name="plus" :size="18" /> Catat Peminjaman
      </BaseButton>
    </div>

    <section class="card">
      <!-- Navigasi Filter Berbentuk Tab -->
      <div class="tab-bar" role="tablist">
        <button
          v-for="tab in tabStatus"
          :key="tab.value"
          type="button"
          role="tab"
          class="tab-item"
          :class="{ aktif: filter.status === tab.value }"
          @click="pilihTab(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="toolbar">
        <BaseInput
          v-model="filter.search"
          placeholder="Cari nama peminjam, NIM, atau kode alat…"
        />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Peminjam</th>
              <th>Alat</th>
              <th class="text-right">Jumlah</th>
              <th>Tgl Pinjam</th>
              <th>Rencana Kembali</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody :class="{ memuat: loading }">
            <tr v-for="item in daftarPeminjaman" :key="item.id">
              <td>
                <strong>{{ item.nama_peminjam || item.peminjam || '-' }}</strong>
                <div class="text-muted">{{ item.nim_peminjam || item.nim || '-' }}</div>
              </td>
              <td>
                <code>{{ item.alat?.kode || '-' }}</code>
                <div>{{ item.alat?.nama || '-' }}</div>
              </td>
              <td class="text-right">{{ item.jumlah }}</td>
              <td>{{ item.tanggal_pinjam || '-' }}</td>
              <td>{{ item.tanggal_rencana_kembali || item.rencana_kembali || '-' }}</td>
              <td><StatusBadge :value="item.status" /></td>
              <td>
                <div class="actions">
                  <BaseButton
                    v-if="item.status !== 'dikembalikan'"
                    size="sm"
                    :loading="Boolean(prosesKembali[item.id])"
                    @click="prosesPengembalian(item)"
                  >
                    Kembalikan
                  </BaseButton>
                  <span v-else class="text-muted teks-selesai">
                    Selesai ({{ item.tanggal_kembali || 'Dikembalikan' }})
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-if="!loading && !galat && daftarPeminjaman.length === 0"
        message="Tidak ada data peminjaman pada kategori status ini."
      />
      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>
  </div>
</template>

<style scoped>
.tab-bar {
  display: flex;
  gap: var(--space-2);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-4);
  overflow-x: auto;
}
.tab-item {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: var(--space-2) var(--space-3);
  font: inherit;
  font-weight: 500;
  color: var(--color-text-muted);
  cursor: pointer;
  white-space: nowrap;
}
.tab-item:hover {
  color: var(--color-text);
}
.tab-item.aktif {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}
.memuat { opacity: 0.5; }
.teks-selesai { font-size: var(--font-size-xs); }
code {
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}
</style>