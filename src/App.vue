<!-- src/App.vue -->
<script setup>
import { RouterView } from 'vue-router'
import ToastContainer from '@/components/base/ToastContainer.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'
</script>

<template>
  <RouterView />
  <ToastContainer />
  <ConfirmDialog />
</template>