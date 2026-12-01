<script setup lang="ts">
import RobotIcon from './RobotIcon.vue'

withDefaults(defineProps<{ label?: string }>(), { label: 'AI' })
</script>

<template>
  <span class="ai-badge" title="Created by AI"><RobotIcon />{{ label }}</span>
</template>
