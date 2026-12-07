<!-- src/views/alat/AlatDetailView.vue -->
<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getAlatById } from '@/services/alatService'
import { pesanGalat } from '@/utils/errors'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import EmptyState from '@/components/base/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const galat = ref('')

async function muatDetail() {
  loading.value = true
  galat.value = ''
  try {
    // 1. Ambil detail alat berdasarkan :id
    const resAlat = await getAlatById(route.params.id)
    alat.value = resAlat.data ?? resAlat

    // 2. Ambil riwayat peminjaman berdasarkan kode alat
    if (alat.value?.kode) {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
      const token = auth.token || localStorage.getItem('token') || ''
      const res = await fetch(
        `${baseUrl}/peminjaman?search=${encodeURIComponent(alat.value.kode)}&per_page=20`,
        {
          headers: {
            Accept: 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      )
      if (res.ok) {
        const json = await res.json()
        const daftar = json.data ?? json ?? []
        riwayat.value = Array.isArray(daftar) ? daftar : []
      }
    }
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

onMounted(muatDetail)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Detail Alat</h1>
        <p>Informasi lengkap inventaris dan riwayat peminjaman alat.</p>
      </div>
      <div class="aksi-header">
        <BaseButton variant="secondary" @click="router.push('/alat')">
          Kembali
        </BaseButton>
        <BaseButton v-if="alat && auth.isAdmin" @click="router.push(`/alat/${alat.id}/ubah`)">
          <AppIcon name="edit" :size="16" /> Ubah Alat
        </BaseButton>
      </div>
    </div>

    <AlertMessage :message="galat" />

    <section v-if="loading" class="card">
      <p class="text-muted">Memuat detail alat...</p>
    </section>

    <template v-else-if="alat">
      <!-- Kartu Semua Kolom Detail Alat -->
      <section class="card detail-card">
        <div class="detail-header">
          <div>
            <code>{{ alat.kode }}</code>
            <h2>{{ alat.nama }}</h2>
          </div>
          <StatusBadge :value="alat.kondisi" />
        </div>

        <dl class="detail-grid">
          <div>
            <dt>Kategori</dt>
            <dd>{{ alat.kategori?.nama || '-' }}</dd>
          </div>
          <div>
            <dt>Merek / Tipe</dt>
            <dd>{{ alat.merek || '-' }}</dd>
          </div>
          <div>
            <dt>Lokasi Penyimpanan</dt>
            <dd>{{ alat.lokasi || '-' }}</dd>
          </div>
          <div>
            <dt>Ketersediaan Stok</dt>
            <dd>
              <strong :class="{ 'stok-habis': Number(alat.jumlah_tersedia) === 0 }">
                {{ alat.jumlah_tersedia }}
              </strong>
              / {{ alat.jumlah_total }} unit
            </dd>
          </div>
          <div class="kolom-penuh">
            <dt>Deskripsi / Spesifikasi</dt>
            <dd>{{ alat.deskripsi || 'Tidak ada keterangan tambahan.' }}</dd>
          </div>
        </dl>
      </section>

      <!-- Kartu Riwayat Peminjaman -->
      <section class="card">
        <h3>Riwayat Peminjaman ({{ alat.kode }})</h3>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Kode Pinjam</th>
                <th>Peminjam</th>
                <th class="text-right">Jumlah</th>
                <th>Tanggal Pinjam</th>
                <th>Tanggal Kembali</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in riwayat" :key="item.id">
                <td><code>{{ item.kode || `#${item.id}` }}</code></td>
                <td>{{ item.peminjam?.nama || item.user?.name || item.nama_peminjam || '-' }}</td>
                <td class="text-right">{{ item.jumlah ?? 1 }}</td>
                <td>{{ item.tanggal_pinjam || '-' }}</td>
                <td>{{ item.tanggal_kembali || item.rencana_kembali || '-' }}</td>
                <td><StatusBadge :value="item.status" /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <EmptyState
          v-if="riwayat.length === 0"
          message="Belum ada riwayat peminjaman untuk alat ini."
        />
      </section>
    </template>
  </div>
</template>

<style scoped>
.aksi-header { display: flex; gap: var(--space-2); }
.detail-card { margin-bottom: var(--space-4); }
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}
.detail-header h2 { margin-top: var(--space-1); }
.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
}
.detail-grid dt {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-bottom: 4px;
}
.detail-grid dd { margin: 0; font-weight: 500; }
.kolom-penuh { grid-column: 1 / -1; }
.stok-habis { color: var(--color-danger, #dc2626); }
h3 { margin-bottom: var(--space-3); }
code {
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}
</style>