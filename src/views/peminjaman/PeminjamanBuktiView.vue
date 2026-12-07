<!-- src/views/peminjaman/PeminjamanBuktiView.vue -->
<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPeminjaman } from '@/services/peminjamanService'
import { formatTanggal } from '@/utils/format'
import { pesanGalat } from '@/utils/errors'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const route = useRoute()
const router = useRouter()

const transaksi = ref(null)
const memuat = ref(true)
const galat = ref('')

function cetakBukti() {
  window.print()
}

onMounted(async () => {
  try {
    const hasil = await getPeminjaman({ per_page: 200 })
    const daftar = hasil.data ?? hasil ?? []
    transaksi.value = daftar.find((item) => String(item.id) === String(route.params.id)) || null

    if (!transaksi.value) {
      galat.value = 'Data transaksi peminjaman tidak ditemukan.'
    } else {
      await nextTick()
      setTimeout(() => window.print(), 300)
    }
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    memuat.value = false
  }
})
</script>

<template>
  <div class="bukti-wrapper">
    <div class="no-print toolbar-cetak">
      <BaseButton variant="secondary" @click="router.push('/peminjaman')">
        &larr; Kembali ke Daftar
      </BaseButton>
      <BaseButton @click="cetakBukti">
        Cetak Bukti
      </BaseButton>
    </div>

    <AlertMessage :message="galat" />

    <div v-if="memuat" class="card">Memuat ringkasan transaksi...</div>

    <div v-else-if="transaksi" class="card kertas-bukti">
      <header class="kop-bukti">
        <div>
          <h2>SIPINLAB — Bukti Peminjaman Alat Laboratorium</h2>
          <p class="sub-kop">Sistem Informasi Peminjaman &amp; Inventaris Laboratorium</p>
        </div>
        <div class="kode-box">
          <span>Kode Transaksi</span>
          <strong>{{ transaksi.kode || `PJM-${transaksi.id}` }}</strong>
        </div>
      </header>

      <table class="tabel-ringkas">
        <tbody>
          <tr>
            <th>Nama Peminjam</th>
            <td>{{ transaksi.nama_peminjam || transaksi.peminjam || '-' }}</td>
          </tr>
          <tr>
            <th>NIM / No. Identitas</th>
            <td>{{ transaksi.nim_peminjam || transaksi.nim || '-' }}</td>
          </tr>
          <tr>
            <th>Alat Laboratorium</th>
            <td>
              <strong>{{ transaksi.alat?.kode }}</strong> &mdash; {{ transaksi.alat?.nama || '-' }}
            </td>
          </tr>
          <tr>
            <th>Lokasi Penyimpanan</th>
            <td>{{ transaksi.alat?.lokasi || '-' }}</td>
          </tr>
          <tr>
            <th>Jumlah Dipinjam</th>
            <td>{{ transaksi.jumlah }} unit</td>
          </tr>
          <tr>
            <th>Tanggal Pinjam</th>
            <td>{{ formatTanggal(transaksi.tanggal_pinjam) }}</td>
          </tr>
          <tr>
            <th>Rencana Tanggal Kembali</th>
            <td>
              {{
                formatTanggal(
                  transaksi.tanggal_kembali_rencana ||
                    transaksi.tanggal_rencana_kembali ||
                    transaksi.rencana_tanggal_kembali ||
                    transaksi.rencana_kembali,
                )
              }}
            </td>
          </tr>
          <tr>
            <th>Status Transaksi</th>
            <td style="text-transform: capitalize">{{ transaksi.status }}</td>
          </tr>
          <tr>
            <th>Keperluan / Catatan</th>
            <td>{{ transaksi.keperluan || transaksi.keterangan || '-' }}</td>
          </tr>
        </tbody>
      </table>

      <footer class="ttd-grid">
        <div>
          <p>Peminjam,</p>
          <div class="garis-ttd">{{ transaksi.nama_peminjam || transaksi.peminjam }}</div>
        </div>
        <div>
          <p>Petugas Laboratorium,</p>
          <div class="garis-ttd">Admin Laboratorium</div>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.bukti-wrapper {
  max-width: 760px;
  margin: 0 auto;
}
.toolbar-cetak {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.kertas-bukti {
  padding: 28px 32px;
  background: #ffffff;
}
.kop-bukti {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #0f172a;
  padding-bottom: 14px;
  margin-bottom: 20px;
  gap: 16px;
}
.kop-bukti h2 {
  margin: 0 0 4px;
  font-size: 1.15rem;
}
.sub-kop {
  margin: 0;
  color: #64748b;
  font-size: 0.875rem;
}
.kode-box {
  text-align: right;
  border: 1px solid #cbd5e1;
  padding: 6px 12px;
  border-radius: 6px;
}
.kode-box span {
  display: block;
  font-size: 0.75rem;
  color: #64748b;
}
.tabel-ringkas {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 28px;
}
.tabel-ringkas th,
.tabel-ringkas td {
  border: 1px solid #e2e8f0;
  padding: 10px 12px;
  text-align: left;
  font-size: 0.925rem;
}
.tabel-ringkas th {
  width: 36%;
  background: #f8fafc;
  color: #334155;
}
.ttd-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  text-align: center;
  margin-top: 24px;
}
.garis-ttd {
  margin-top: 56px;
  border-top: 1px solid #334155;
  padding-top: 6px;
  font-weight: 600;
}

@media print {
  .no-print {
    display: none !important;
  }
  .bukti-wrapper {
    max-width: 100%;
    margin: 0;
  }
  .kertas-bukti {
    border: none !important;
    box-shadow: none !important;
    padding: 0;
  }
}
</style>