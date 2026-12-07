<!-- src/components/base/ConfirmDialog.vue -->
<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useConfirmStore } from '@/stores/confirm'
import BaseButton from './BaseButton.vue'

const dialog = useConfirmStore()

// Tombol Esc membatalkan dialog
function tekanTombol(e) {
  if (e.key === 'Escape' && dialog.terbuka) dialog.jawab(false)
}
onMounted(() => window.addEventListener('keydown', tekanTombol))
onBeforeUnmount(() => window.removeEventListener('keydown', tekanTombol))
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="dialog.terbuka" class="overlay" @click.self="dialog.jawab(false)">
        <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="judul-konfirmasi">
          <h3 id="judul-konfirmasi" class="judul">{{ dialog.opsi.judul }}</h3>
          <p v-if="dialog.opsi.pesan" class="pesan">{{ dialog.opsi.pesan }}</p>
          <div class="aksi">
            <BaseButton variant="secondary" @click="dialog.jawab(false)">{{ dialog.opsi.teksBatal }}</BaseButton>
            <BaseButton :variant="dialog.opsi.bahaya ? 'danger' : 'primary'" @click="dialog.jawab(true)">
              {{ dialog.opsi.teksOk }}
            </BaseButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed; inset: 0; z-index: 60;
  display: flex; align-items: center; justify-content: center; padding: var(--space-4);
  background: rgb(15 23 42 / 45%);
}
.dialog {
  width: 100%; max-width: 400px; padding: var(--space-5);
  background: var(--color-surface); border-radius: var(--radius-md);
  box-shadow: 0 16px 40px rgb(15 23 42 / 25%);
}
.judul { margin: 0 0 var(--space-2); font-size: var(--font-size-md); font-weight: 700; }
.pesan { margin: 0 0 var(--space-4); color: var(--color-text-muted); }
.aksi { display: flex; justify-content: flex-end; gap: var(--space-2); }
.dialog-enter-from, .dialog-leave-to { opacity: 0; }
.dialog-enter-active, .dialog-leave-active { transition: opacity 0.15s; }
</style>