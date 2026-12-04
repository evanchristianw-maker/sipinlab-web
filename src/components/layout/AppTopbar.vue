<!-- sipinlab-web/src/components/layout/AppTopbar.vue -->
<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppIcon from '@/components/base/AppIcon.vue'

defineProps({
  title: { type: String, default: '' },
})
defineEmits(['toggle-menu'])

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const breadcrumbs = computed(() => {
  const matched = route.matched
    .filter((item) => item.meta?.title)
    .map((item) => ({
      title: item.meta.title,
      path: item.path,
    }))

  if (route.path !== '/') {
    return [{ title: 'Dasbor', path: '/' }, ...matched]
  }
  return matched
})

async function keluar() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="topbar">
    <div class="left">
      <button type="button" class="menu-btn" aria-label="Buka menu" @click="$emit('toggle-menu')">
        <AppIcon name="menu" />
      </button>
      <div class="title-group">
        <h1>{{ title }}</h1>
        <nav v-if="breadcrumbs.length" class="breadcrumb" aria-label="Breadcrumb">
          <template v-for="(crumb, index) in breadcrumbs" :key="crumb.path">
            <span v-if="index > 0" class="sep">/</span>
            <RouterLink v-if="index < breadcrumbs.length - 1" :to="crumb.path" class="crumb-link">
              {{ crumb.title }}
            </RouterLink>
            <span v-else class="crumb-current">{{ crumb.title }}</span>
          </template>
        </nav>
      </div>
    </div>

    <div class="right">
      <div v-if="auth.user" class="user">
        <div class="user-info">
          <strong>{{ auth.user.name }}</strong>
          <small>{{ auth.user.role }}</small>
        </div>
        <span class="avatar">{{ auth.user.name.charAt(0).toUpperCase() }}</span>
      </div>
      <button type="button" class="logout-btn" @click="keluar">
        <AppIcon name="logout" :size="16" />
        <span>Keluar</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  min-height: var(--topbar-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  padding: 10px var(--space-5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}
.left {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.title-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.title-group h1 {
  font-size: var(--font-size-md);
  font-weight: 600;
  margin: 0;
  line-height: 1.2;
}
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}
.crumb-link {
  color: var(--color-primary);
  text-decoration: none;
}
.crumb-link:hover {
  text-decoration: underline;
}
.crumb-current {
  color: var(--color-text-muted);
}
.sep {
  opacity: 0.6;
}
.menu-btn {
  display: none;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 6px;
  cursor: pointer;
}
.right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}
.user {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.user-info {
  text-align: right;
  line-height: 1.2;
}
.user-info strong {
  display: block;
  font-size: var(--font-size-xs);
}
.user-info small {
  font-size: 11px;
  color: var(--color-text-muted);
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  display: grid;
  place-items: center;
  font-size: var(--font-size-xs);
  font-weight: 700;
}
.logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 6px 12px;
  font-size: var(--font-size-xs);
  cursor: pointer;
}
.logout-btn:hover {
  background: var(--color-bg);
}
@media (max-width: 960px) {
  .menu-btn {
    display: inline-flex;
  }
}
@media (max-width: 560px) {
  .user-info {
    display: none;
  }
}
</style>