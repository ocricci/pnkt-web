<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Ticket } from '@/api/types'
import { useHoverExpand } from '@/composables/useHoverExpand'
import { useNow } from '@/composables/useNow'
import { ageLabel, PEOPLE, STATUS_LABEL, ticketCode } from '@/format'
import AiBadge from './AiBadge.vue'
import MoveControls from './MoveControls.vue'
import UserAvatar from './UserAvatar.vue'

const props = defineProps<{ ticket: Ticket }>()
const emit = defineEmits<{ open: []; move: [direction: -1 | 1] }>()

const now = useNow()
const { expanded, cardEvents, actionEvents } = useHoverExpand()
const dragging = ref(false)

const age = computed(() => ageLabel(props.ticket.status_changed_at, now.value))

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
    class="card"
    :class="{ expanded, dragging }"
    draggable="true"
    v-on="cardEvents"
    @dragstart="onDragStart"
    @dragend="dragging = false"
    @click="onClick"
  >
    <div class="card-top">
      <span class="ticket-id">{{ ticketCode(ticket.id) }}<AiBadge v-if="ticket.ai" /></span>
      <span class="tag">{{ ticket.tag }}</span>
    </div>
    <h3>{{ ticket.title }}</h3>
    <p>{{ ticket.description }}</p>
    <div class="card-bottom">
      <span class="card-meta">
        <UserAvatar :who="ticket.assignee" :title="`Assigned to ${PEOPLE[ticket.assignee]}`" />
        <span class="age" :title="`In ${STATUS_LABEL[ticket.status]} for ${age}`">{{ age }}</span>
      </span>
      <MoveControls :status="ticket.status" v-on="actionEvents" @move="emit('move', $event)" />
    </div>
  </article>
</template>
