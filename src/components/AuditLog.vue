<script setup lang="ts">
import type { TicketEvent } from '@/api/types'
import { eventText, fmt, PEOPLE } from '@/format'
import UserAvatar from './UserAvatar.vue'

defineProps<{ events: TicketEvent[]; fresh: Set<number> }>()
</script>

<template>
  <ol class="log">
    <li v-for="event in events" :key="event.id" :class="{ new: fresh.has(event.id) }">
      <UserAvatar :who="event.actor" />
      <div>
        <div class="what">
          <strong>{{ PEOPLE[event.actor] }}</strong> {{ eventText(event) }}
        </div>
        <span v-if="event.change" class="change">{{ event.change }}</span>
        <div class="when">{{ fmt(event.created_at) }}</div>
      </div>
    </li>
  </ol>
</template>
