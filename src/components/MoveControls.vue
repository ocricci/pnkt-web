<script setup lang="ts">
import type { TicketStatus } from '@/api/types'

defineProps<{ status: TicketStatus }>()
const emit = defineEmits<{ move: [direction: -1 | 1] }>()
</script>

<template>
  <div class="moves">
    <button v-if="status === 'todo'" class="link-btn" @click="emit('move', 1)">Start &rarr;</button>
    <button v-else-if="status === 'done'" class="link-btn" @click="emit('move', -1)">
      &larr; Bring back
    </button>
    <template v-else>
      <button aria-label="Move back to To Do" @click="emit('move', -1)">&larr;</button>
      <button aria-label="Move to Done" @click="emit('move', 1)">&rarr;</button>
    </template>
  </div>
</template>
