<!-- src/views/peminjaman/PeminjamanFormView.vue -->
<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { useConfirmStore } from '@/stores/confirm'
import { getAlat } from '@/services/alatService'
import { createPeminjaman } from '@/services/peminjamanService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()
const dialog = useConfirmStore()

const hariIni = new Date().toISOString().slice(0, 10)
const besok = new Date(Date.now() + 86400000).toISOString().slice(0, 10)

const form = reactive({
  alat_id: '',
  nama_peminjam: '',
  nim_peminjam: '',
  jumlah: 1,
  tanggal_pinjam: hariIni,
  tanggal_rencana_kembali: besok,
  keperluan: '',
})

const daftarAlat = ref([])
const errors = ref({})
const galat = ref('')
const menyimpan = ref(false)
const sudahDisimpan = ref(false)
const snapshotAwal = ref(JSON.stringify(form))

const adaPerubahan = computed(
  () => !sudahDisimpan.value && JSON.stringify(form) !== snapshotAwal.value,
)

// Hanya tampilkan alat yang tidak rusak berat dan masih memiliki stok tersedia
const opsiAlat = computed(() =>
  daftarAlat.value
    .filter((a) => a.kondisi !== 'rusak_berat' && Number(a.jumlah_tersedia) > 0)
    .map((a) => ({
      value: a.id,
      label: `${a.kode} - ${a.nama} (Tersedia: ${a.jumlah_tersedia} unit)`,
    })),
)

const alatTerpilih = computed(() =>
  daftarAlat.value.find((a) => Number(a.id) === Number(form.alat_id)) || null,
)

const stokTersedia = computed(() =>
  alatTerpilih.value ? Number(alatTerpilih.value.jumlah_tersedia) : 0,
)

const infoStok = computed(() => {
  if (!alatTerpilih.value) return 'Pilih alat terlebih dahulu untuk melihat stok.'
  if (stokTersedia.value === 0) return 'Stok alat ini sedang habis (0 unit tersedia).'
  return `Maksimal dapat dipinjam: ${stokTersedia.value} unit (Lokasi: ${alatTerpilih.value.lokasi || '-'}).`
})

watch(
  () => form.alat_id,
  () => {
    if (errors.value.jumlah) delete errors.value.jumlah
  },
)

function validasiKlien() {
  const e = {}
  if (!form.alat_id) e.alat_id = 'Alat wajib dipilih.'
  if (!form.nama_peminjam.trim()) e.nama_peminjam = 'Nama peminjam wajib diisi.'
  if (!form.nim_peminjam.trim()) e.nim_peminjam = 'NIM / identitas peminjam wajib diisi.'

  const jml = Number(form.jumlah)
  if (!(jml >= 1)) {
    e.jumlah = 'Jumlah pinjam minimal 1 unit.'
  } else if (alatTerpilih.value && jml > stokTersedia.value) {
    e.jumlah = `Maksimal ${stokTersedia.value} unit.`
  }

  if (!form.tanggal_pinjam) e.tanggal_pinjam = 'Tanggal pinjam wajib diisi.'
  if (!form.tanggal_rencana_kembali) {
    e.tanggal_rencana_kembali = 'Rencana tanggal kembali wajib diisi.'
  } else if (form.tanggal_rencana_kembali < form.tanggal_pinjam) {
    e.tanggal_rencana_kembali = 'Tanggal kembali tidak boleh sebelum tanggal pinjam.'
  }

  errors.value = e
  return Object.keys(e).length === 0
}

async function simpan() {
  if (menyimpan.value) return
  galat.value = ''

  if (!validasiKlien()) {
    toast.error('Periksa kembali isian formulir yang ditandai merah.')
    return
  }

  menyimpan.value = true
  try {
    const payload = {
      alat_id: Number(form.alat_id),
      nama_peminjam: form.nama_peminjam.trim(),
      peminjam: form.nama_peminjam.trim(),
      nim_peminjam: form.nim_peminjam.trim(),
      nim: form.nim_peminjam.trim(),
      jumlah: Number(form.jumlah),
      tanggal_pinjam: form.tanggal_pinjam,
      tanggal_kembali_rencana: form.tanggal_rencana_kembali,
      tanggal_rencana_kembali: form.tanggal_rencana_kembali,
      rencana_kembali: form.tanggal_rencana_kembali,
      keperluan: form.keperluan.trim(),
      keterangan: form.keperluan.trim(),
    }
    const hasil = await createPeminjaman(payload)
    sudahDisimpan.value = true

    const kodePjm = hasil.data?.kode || hasil.kode
    const pesanSukses =
      hasil.message && hasil.message.includes('PJM-')
        ? hasil.message
        : kodePjm
          ? `Peminjaman berhasil dicatat. Kode: ${kodePjm}`
          : 'Peminjaman berhasil dicatat.'

    toast.success(pesanSukses)
    router.push('/peminjaman')
  } catch (error) {
    const validasiServer = galatValidasi(error)
    errors.value = {
      ...validasiServer,
      nama_peminjam: validasiServer.nama_peminjam || validasiServer.peminjam,
      nim_peminjam: validasiServer.nim_peminjam || validasiServer.nim,
      tanggal_rencana_kembali:
        validasiServer.tanggal_kembali_rencana ||
        validasiServer.tanggal_rencana_kembali ||
        validasiServer.rencana_tanggal_kembali ||
        validasiServer.tanggal_kembali ||
        validasiServer.rencana_kembali,
    }

    const daftarPesan = Object.values(validasiServer).flat()
    if (daftarPesan.length > 0) {
      galat.value = daftarPesan.join(' ')
    } else {
      galat.value = pesanGalat(error)
    }
    toast.error(galat.value)
  } finally {
    menyimpan.value = false
  }
}

onBeforeRouteLeave(async () => {
  if (!adaPerubahan.value) return true
  return await dialog.konfirmasi({
    judul: 'Perubahan belum disimpan',
    pesan: 'Data peminjaman belum disimpan. Yakin ingin meninggalkan halaman ini?',
    teksOk: 'Tinggalkan',
    bahaya: true,
  })
})

onMounted(async () => {
  try {
    const hasil = await getAlat({ per_page: 100 })
    daftarAlat.value = hasil.data ?? []
    snapshotAwal.value = JSON.stringify(form)
  } catch (error) {
    galat.value = pesanGalat(error)
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Catat Peminjaman</h1>
        <p>Pilih alat yang tersedia dan isi identitas peminjam. Stok berkurang otomatis setelah disimpan.</p>
      </div>
    </div>

    <form class="card form-card" novalidate @submit.prevent="simpan">
      <AlertMessage :message="galat" />

      <div class="form-grid">
        <BaseSelect
          v-model="form.alat_id"
          class="full"
          label="Alat Laboratorium"
          :options="opsiAlat"
          placeholder="Pilih alat yang akan dipinjam"
          :error="errors.alat_id"
          required
        />

        <div v-if="alatTerpilih" class="full info-kotak-hijau">
          Lokasi: {{ alatTerpilih.lokasi || '-' }} &middot; Unit tersedia:
          {{ alatTerpilih.jumlah_tersedia }} dari {{ alatTerpilih.jumlah_total ?? alatTerpilih.jumlah_tersedia }}
        </div>

        <BaseInput
          v-model="form.nama_peminjam"
          label="Nama Peminjam"
          placeholder="Contoh: Budi Santoso"
          :error="errors.nama_peminjam"
          required
        />

        <BaseInput
          v-model="form.nim_peminjam"
          label="NIM / No. Identitas"
          placeholder="Contoh: V3425001"
          :error="errors.nim_peminjam"
          required
        />

        <BaseInput
          v-model="form.jumlah"
          label="Jumlah Pinjam"
          type="number"
          :error="errors.jumlah"
          :hint="infoStok"
          required
        />

        <BaseInput
          v-model="form.tanggal_pinjam"
          label="Tanggal Pinjam"
          type="date"
          :error="errors.tanggal_pinjam"
          required
        />

        <BaseInput
          v-model="form.tanggal_rencana_kembali"
          label="Rencana Tanggal Kembali"
          type="date"
          :error="errors.tanggal_rencana_kembali"
          required
        />

        <BaseInput
          v-model="form.keperluan"
          class="full"
          label="Keperluan / Catatan"
          type="textarea"
          placeholder="Contoh: Praktikum Pemrograman Web / Tugas Akhir (opsional)"
          :error="errors.keperluan"
        />
      </div>

      <div class="form-actions">
        <BaseButton type="button" variant="secondary" @click="router.push('/peminjaman')">
          Batal
        </BaseButton>
        <BaseButton type="submit" :loading="menyimpan">
          Simpan Peminjaman
        </BaseButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card { max-width: 760px; }
.info-kotak-hijau {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
  padding: 10px 14px;
  border-radius: var(--radius-md, 8px);
  font-size: var(--font-size-sm, 0.875rem);
  font-weight: 500;
}
</style>