<!-- src/views/alat/AlatFormView.vue -->
<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { useConfirmStore } from '@/stores/confirm'
import { createAlat, getAlatById, updateAlat } from '@/services/alatService'
import { getKategori } from '@/services/kategoriService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { opsiKondisi } from '@/utils/format'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

// "id" dikirim oleh router (props: true). Bila ada → mode ubah, bila tidak → mode tambah.
const props = defineProps({ id: { type: String, default: null } })
const router = useRouter()
const toast = useToastStore()
const dialog = useConfirmStore()
const modeUbah = computed(() => Boolean(props.id))

const form = reactive({
  kategori_id: '', kode: '', nama: '', merek: '', lokasi: '',
  jumlah_total: 1, kondisi: 'baik', keterangan: '',
})
const errors = ref({})
const galat = ref('')
const opsiKategori = ref([])
const menyimpan = ref(false)
const infoStok = ref('')

// Tugas Mandiri 3: Pelacakan status perubahan formulir
const snapshotAwal = ref(JSON.stringify(form))
const sudahDisimpan = ref(false)
const adaPerubahan = computed(
  () => !sudahDisimpan.value && JSON.stringify(form) !== snapshotAwal.value,
)

// Validasi sisi klien: cegah kiriman yang jelas salah sebelum ke server
function validasiKlien() {
  const e = {}
  if (!form.kategori_id) e.kategori_id = 'Kategori wajib dipilih.'
  if (!form.kode.trim()) e.kode = 'Kode wajib diisi.'
  if (!form.nama.trim()) e.nama = 'Nama alat wajib diisi.'
  if (!(Number(form.jumlah_total) >= 1)) e.jumlah_total = 'Jumlah total minimal 1.'
  errors.value = e
  return Object.keys(e).length === 0
}

async function simpan() {
  galat.value = ''
  if (!validasiKlien()) return
  menyimpan.value = true
  try {
    const payload = { ...form, jumlah_total: Number(form.jumlah_total) }
    const hasil = modeUbah.value ? await updateAlat(props.id, payload) : await createAlat(payload)
    sudahDisimpan.value = true
    toast.success(hasil.message)
    router.push({ name: 'alat' })
  } catch (error) {
    // Galat 422 dari Laravel ditampilkan di bawah kolom masing-masing
    errors.value = galatValidasi(error)
    if (!Object.keys(errors.value).length) galat.value = pesanGalat(error)
  } finally {
    menyimpan.value = false
  }
}

// Tugas Mandiri 3: Cegah perpindahan rute jika ada perubahan belum disimpan
onBeforeRouteLeave(async () => {
  if (!adaPerubahan.value) return true

  const lanjutKeluar = await dialog.konfirmasi({
    judul: 'Perubahan belum disimpan',
    pesan: 'Data formulir telah diubah dan belum disimpan. Yakin ingin meninggalkan halaman ini?',
    teksOk: 'Tinggalkan',
    bahaya: true,
  })
  return lanjutKeluar
})

// Pengaman tambahan jika pengguna menutup atau me-reload tab browser
function cegahTutupTab(event) {
  if (!adaPerubahan.value) return
  event.preventDefault()
  event.returnValue = ''
}

onMounted(async () => {
  window.addEventListener('beforeunload', cegahTutupTab)
  try {
    const kategori = await getKategori()
    opsiKategori.value = kategori.map((k) => ({ value: k.id, label: k.nama }))

    if (modeUbah.value) {
      const alat = await getAlatById(props.id)
      Object.assign(form, {
        kategori_id: alat.kategori_id,
        kode: alat.kode,
        nama: alat.nama,
        merek: alat.merek ?? '',
        lokasi: alat.lokasi ?? '',
        jumlah_total: alat.jumlah_total,
        kondisi: alat.kondisi,
        keterangan: alat.keterangan ?? '',
      })
      const dipinjam = alat.jumlah_total - alat.jumlah_tersedia
      infoStok.value = `${alat.jumlah_tersedia} unit tersedia, ${dipinjam} unit sedang dipinjam.`
    }
    // Simpan kondisi awal formulir setelah data API selesai dimuat
    snapshotAwal.value = JSON.stringify(form)
  } catch (error) {
    galat.value = pesanGalat(error)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', cegahTutupTab)
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>{{ modeUbah ? 'Ubah Alat' : 'Tambah Alat' }}</h1>
        <p>Kolom bertanda * wajib diisi.</p>
      </div>
    </div>

    <form class="card form-card" novalidate @submit.prevent="simpan">
      <AlertMessage :message="galat" />
      <div class="form-grid">
        <BaseSelect v-model="form.kategori_id" label="Kategori" :options="opsiKategori"
          placeholder="Pilih kategori" :error="errors.kategori_id" required />
        <BaseInput v-model="form.kode" label="Kode alat" placeholder="OPT-004" :error="errors.kode" required />
        <BaseInput v-model="form.nama" class="full" label="Nama alat" placeholder="Mikroskop Binokuler"
          :error="errors.nama" required />
        <BaseInput v-model="form.merek" label="Merek" placeholder="Olympus" :error="errors.merek" />
        <BaseInput v-model="form.lokasi" label="Lokasi penyimpanan" placeholder="Lemari A1" :error="errors.lokasi" />
        <BaseInput v-model="form.jumlah_total" label="Jumlah total unit" type="number"
          :error="errors.jumlah_total" :hint="infoStok" required />
        <BaseSelect v-model="form.kondisi" label="Kondisi" :options="opsiKondisi" :error="errors.kondisi" required />
        <BaseInput v-model="form.keterangan" class="full" label="Keterangan" type="textarea"
          placeholder="Catatan tambahan (opsional)" :error="errors.keterangan" />
      </div>
      <div class="form-actions">
        <BaseButton type="button" variant="secondary" @click="router.back()">Batal</BaseButton>
        <BaseButton type="submit" :loading="menyimpan">Simpan</BaseButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card { max-width: 760px; }
</style>