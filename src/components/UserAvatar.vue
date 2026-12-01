<script setup lang="ts">
import type { Actor } from '@/api/types'
import { PEOPLE } from '@/format'
import RobotIcon from './RobotIcon.vue'

defineProps<{ who: Actor; title?: string }>()
</script>

<template>
  <span v-if="who === 'AI'" class="avatar ai" :title="title ?? PEOPLE.AI"><RobotIcon /></span>
  <span v-else class="avatar" :title="title">{{ who }}</span>
</template>
