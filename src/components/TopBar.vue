<script setup lang="ts">
import ThemeSwitch from '@/components/ThemeSwitch.vue'
</script>

<template>
  <!-- A dark bar across the top of every page, like old Basecamp's -->
  <nav class="topbar" aria-label="Main">
    <div class="container topbar-inner">
      <RouterLink :to="{ name: 'boards' }" class="topbar-link" exact-active-class="current">Boards</RouterLink>
      <ThemeSwitch />
    </div>
  </nav>
</template>
