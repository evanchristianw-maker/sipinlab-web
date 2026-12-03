<script setup>
import StatusBadge from '@/components/base/StatusBadge.vue'

// Sementara memakai data tetap. Pada Modul 6 diganti data dari store Pinia.
const user = {
  name: 'Admin Laboratorium',
  email: 'admin@sipinlab.test',
  role: 'admin',
}
</script>

<template>
  <section class="profil-page">
    <header class="page-head">
      <h1>Profil Pengguna</h1>
      <p class="text-muted">Informasi akun petugas laboratorium yang sedang aktif.</p>
    </header>

    <div class="profil-card">
      <div class="avatar">{{ user.name.charAt(0) }}</div>
      <div class="detail">
        <h2>{{ user.name }}</h2>
        <p class="text-muted">{{ user.email }}</p>
        <div class="role-row">
          <span>Peran:</span>
          <StatusBadge :value="user.role" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-head {
  margin-bottom: var(--space-4);
}
.page-head h1 {
  font-size: var(--font-size-xl);
}
.profil-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  max-width: 520px;
}
.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  display: grid;
  place-items: center;
  font-size: var(--font-size-lg);
  font-weight: 700;
}
.detail h2 {
  font-size: var(--font-size-md);
  margin-bottom: 2px;
}
.role-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
  font-size: var(--font-size-sm);
}
</style>