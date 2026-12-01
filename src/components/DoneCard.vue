<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Ticket } from '@/api/types'
import { useNow } from '@/composables/useNow'
import { ageLabel, fmt, fmtShort, PEOPLE, ticketCode } from '@/format'
import AiBadge from './AiBadge.vue'
import MoveControls from './MoveControls.vue'
import UserAvatar from './UserAvatar.vue'

const props = defineProps<{ ticket: Ticket }>()
const emit = defineEmits<{ open: []; move: [direction: -1 | 1] }>()

const now = useNow()
const dragging = ref(false)

const age = computed(() => ageLabel(props.ticket.status_changed_at, now.value))
const ago = computed(() => (age.value === 'just now' ? age.value : `${age.value} ago`))

function onDragStart(event: DragEvent) {
  event.dataTransfer?.setData('text/plain', String(props.ticket.id))
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  requestAnimationFrame(() => (dragging.value = true))
}

function onClick(event: MouseEvent) {
  if ((event.target as Element).closest('.moves')) return
  emit('open')
}
</script>

<template>
  <article
    class="card done-card"
    :class="{ dragging }"
    draggable="true"
    @dragstart="onDragStart"
    @dragend="dragging = false"
    @click="onClick"
  >
    <div class="card-top">
      <span class="ticket-id">{{ ticketCode(ticket.id) }}<AiBadge v-if="ticket.ai" /></span>
      <span class="tag">{{ ticket.tag }}</span>
    </div>
    <h3 class="done-title">{{ ticket.title }}</h3>
    <div class="done-bottom">
      <div class="done-by" :title="`Finished by ${PEOPLE[ticket.assignee]} on ${fmt(ticket.status_changed_at)}`">
        <div>
          <div class="when">
            Done on <strong>{{ fmtShort(ticket.status_changed_at) }}</strong>
          </div>
          <div class="who">
            <span :title="`In Done for ${age}`">{{ ago }}</span> · {{ PEOPLE[ticket.assignee] }}
          </div>
        </div>
        <UserAvatar :who="ticket.assignee" />
      </div>
      <MoveControls status="done" @move="emit('move', $event)" />
    </div>
  </article>
</template>
