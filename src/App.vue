<!-- src/App.vue -->
<script setup>
import { RouterView } from 'vue-router'
import ToastContainer from '@/components/base/ToastContainer.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'
import OfflineBanner from '@/components/pwa/OfflineBanner.vue'
import PwaPrompt from '@/components/pwa/PwaPrompt.vue'
</script>

<template>
  <OfflineBanner />
  <RouterView />
  <ToastContainer />
  <ConfirmDialog />
  <PwaPrompt />
</template>
