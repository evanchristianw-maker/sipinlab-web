<!-- sipinlab-web/src/views/LoginView.vue -->
<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { pesanGalat } from '@/utils/errors'
import AlertMessage from '@/components/base/AlertMessage.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import logo from '@/assets/logo.svg'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)

const infoSesi = computed(() =>
  route.query.sesi === 'habis' ? 'Sesi Anda telah berakhir. Silakan masuk kembali.' : '',
)

async function masuk() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(form.email, form.password)
    const tujuan = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(tujuan)
  } catch (e) {
    error.value = pesanGalat(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <section class="brand-panel">
      <img :src="logo" alt="" width="64" height="64" />
      <h1>SIPINLAB</h1>
      <p>Sistem Informasi Peminjaman Alat Laboratorium</p>
      <ul>
        <li>Pantau stok alat secara langsung</li>
        <li>Catat peminjaman dan pengembalian</li>
        <li>Ketahui peminjaman yang terlambat</li>
      </ul>
    </section>

    <section class="form-panel">
      <form class="login-card" @submit.prevent="masuk">
        <h2>Masuk</h2>
        <p class="text-muted">Gunakan akun petugas laboratorium Anda.</p>

        <AlertMessage v-if="infoSesi" type="warning" :message="infoSesi" />
        <AlertMessage :message="error" />

        <BaseInput
          v-model="form.email"
          label="Surel"
          type="email"
          placeholder="nama@sipinlab.test"
          required
        />

        <div class="password-wrapper">
          <BaseInput
            v-model="form.password"
            label="Kata sandi"
            :type="showPassword ? 'text' : 'password'"
            placeholder="••••••••"
            required
          />
          <button
            type="button"
            class="toggle-password"
            :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
            @click="showPassword = !showPassword"
          >
            <svg
              v-if="!showPassword"
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
          </button>
        </div>

        <BaseButton type="submit" :loading="loading" block>Masuk</BaseButton>

        <p class="demo">Akun latihan: <code>admin@sipinlab.test</code> / <code>password</code></p>
      </form>
    </section>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.brand-panel {
  background: linear-gradient(160deg, var(--color-primary) 0%, var(--color-sidebar) 100%);
  color: #fff;
  padding: 64px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-3);
}

.brand-panel h1 {
  font-size: 40px;
  letter-spacing: 0.06em;
}

.brand-panel p {
  margin: 0;
  font-size: var(--font-size-md);
  opacity: 0.9;
}

.brand-panel ul {
  margin: var(--space-5) 0 0;
  padding-left: 20px;
  line-height: 2;
  opacity: 0.9;
}

.form-panel {
  display: grid;
  place-items: center;
  padding: var(--space-5);
}

.login-card {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.login-card h2 {
  font-size: var(--font-size-xl);
}

.login-card > p {
  margin: -8px 0 0;
}

.password-wrapper {
  position: relative;
}

.password-wrapper :deep(input) {
  padding-right: 40px;
}

.toggle-password {
  position: absolute;
  right: 10px;
  bottom: 9px;
  background: transparent;
  border: none;
  padding: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  cursor: pointer;
}

.toggle-password:hover {
  color: var(--color-text);
}

.demo {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  text-align: center;
}

@media (max-width: 860px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .brand-panel {
    padding: var(--space-6) var(--space-5);
  }

  .brand-panel ul {
    display: none;
  }
}
</style>