<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { NewTicket, Ticket } from '@/api/types'
import { useBoard } from '@/composables/useBoard'
import { ORDER } from '@/format'
import BoardColumn from '@/components/BoardColumn.vue'
import BoardHeader from '@/components/BoardHeader.vue'
import ThemeSwitch from '@/components/ThemeSwitch.vue'

const router = useRouter()
const { board, state, error, tags, load, createBoard, updateBoard, moveTicket, createTicket } = useBoard()

onMounted(load)

function step(ticket: Ticket, direction: -1 | 1) {
  const next = ORDER[ORDER.indexOf(ticket.status) + direction]
  if (next) moveTicket(ticket.id, next)
}

const openTicket = (ticket: Ticket) => router.push({ name: 'ticket', params: { id: ticket.id } })

// A new ticket opens straight away on its page, ready for its description...
async function create(input: NewTicket): Promise<string | null> {
  const result = await createTicket(input)
  if ('error' in result) return result.error
  await router.push({ name: 'ticket', params: { id: result.id }, state: { created: true } })
  return null
}
</script>

<template>
  <ThemeSwitch />

  <template v-if="state === 'ready' && board">
    <BoardHeader
      :title="board.title"
      :description="board.description"
      @rename="updateBoard({ title: $event })"
      @describe="updateBoard({ description: $event })"
    />

    <main id="board" class="container">
      <BoardColumn
        v-for="column in board.columns"
        :key="column.status"
        :column="column"
        :tags="tags"
        :create-ticket="column.status === 'todo' ? create : undefined"
        @open="openTicket"
        @move="moveTicket"
        @step="step"
      />
    </main>

    <RouterView v-slot="{ Component }">
      <Transition name="sheet" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </template>

  <div v-else class="container notice">
    <p v-if="state === 'loading'">Loading…</p>
    <template v-else-if="state === 'no-board'">
      <p>There's no board yet.</p>
      <button class="btn-green" @click="createBoard">Create a board</button>
    </template>
    <template v-else>
      <p>Can't reach the API. Is <strong>pnkt-api</strong> running on port 8000?</p>
      <button class="btn-green" @click="load">Try again</button>
    </template>
  </div>

  <div v-if="error" class="toast" role="alert" @click="error = ''">{{ error }}</div>
</template>
