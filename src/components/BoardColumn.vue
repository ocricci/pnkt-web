<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Column, NewTicket, Ticket, TicketStatus } from '@/api/types'
import DoneCard from './DoneCard.vue'
import NewTicketCard from './NewTicketCard.vue'
import TicketCard from './TicketCard.vue'

const DONE_LIMIT = 3

const props = defineProps<{
  column: Column
  tags?: string[]
  createTicket?: (input: NewTicket) => Promise<string | null>
}>()
const emit = defineEmits<{
  open: [ticket: Ticket]
  move: [ticketId: number, to: TicketStatus]
  step: [ticket: Ticket, direction: -1 | 1]
}>()

const dragOver = ref(false)
const isDone = computed(() => props.column.status === 'done')
const visible = computed(() =>
  isDone.value ? props.column.tickets.slice(-DONE_LIMIT) : props.column.tickets,
)

const countLabel = computed(() => {
  const { count, wip_limit } = props.column
  return wip_limit ? `${count} / ${wip_limit}` : String(count)
})
const countTitle = computed(() => {
  const { over_limit, wip_limit } = props.column
  if (!wip_limit) return ''
  return over_limit
    ? 'Over the work-in-progress limit — finish something first'
    : `Work-in-progress limit: ${wip_limit}`
})

function onDragOver(event: DragEvent) {
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  dragOver.value = true
}

function onDragLeave(event: DragEvent) {
  if (!(event.currentTarget as Element).contains(event.relatedTarget as Node | null)) {
    dragOver.value = false
  }
}

function onDrop(event: DragEvent) {
  dragOver.value = false
  const id = Number(event.dataTransfer?.getData('text/plain'))
  if (id && !props.column.tickets.some((t) => t.id === id)) emit('move', id, props.column.status)
}
</script>

<template>
  <section
    class="column"
    :class="{ 'has-cards': column.count > 0, 'over-limit': column.over_limit, 'drag-over': dragOver }"
    :data-status="column.status"
    @dragover.prevent="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <div class="column-header">
      <h2>{{ column.label }}</h2>
      <span class="count" :title="countTitle">{{ countLabel }}</span>
    </div>
    <div class="cards">
      <div v-if="!column.count && !createTicket" class="empty">Drop a ticket here</div>
      <template v-for="ticket in visible" :key="ticket.id">
        <DoneCard
          v-if="isDone"
          :ticket="ticket"
          @open="emit('open', ticket)"
          @move="emit('step', ticket, $event)"
        />
        <TicketCard
          v-else
          :ticket="ticket"
          @open="emit('open', ticket)"
          @move="emit('step', ticket, $event)"
        />
      </template>

      <NewTicketCard v-if="createTicket" :tags="tags ?? []" :create="createTicket" />

      <a v-if="isDone && column.count > DONE_LIMIT" class="see-all" href="#" @click.prevent>
        Done archive ({{ column.count }}) →
      </a>
      <a v-if="column.status === 'todo'" class="see-all" href="#" @click.prevent>Backlog</a>
    </div>
  </section>
</template>
