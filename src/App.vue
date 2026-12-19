<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api/client'
import type { NewTicket, Ticket } from '@/api/types'
import { useBoard } from '@/composables/useBoard'
import { ORDER } from '@/format'
import BoardColumn from '@/components/BoardColumn.vue'
import BoardHeader from '@/components/BoardHeader.vue'
import BoardList from '@/components/BoardList.vue'
import NewBoard from '@/components/NewBoard.vue'
import TopBar from '@/components/TopBar.vue'

const route = useRoute()
const router = useRouter()
const { board, state, error, tags, load, createBoard, updateBoard, moveTicket, createTicket } = useBoard()

// Which board is under the page: the one in the address, the ticket's own, or the first one...
async function show() {
  if (route.name === 'boards') return
  if (route.name === 'board') {
    const id = Number(route.params.boardId)
    if (board.value?.id !== id) await load(id)
  } else if (route.name === 'ticket') {
    const ticketId = Number(route.params.id)
    if (board.value?.columns.some((c) => c.tickets.some((t) => t.id === ticketId))) return
    const boardId = await api.ticket(ticketId).then((t) => t.board_id, () => undefined)
    // An unknown ticket says so on its own page, over the first board...
    if (boardId === undefined || board.value?.id !== boardId) await load(boardId)
  } else if (route.name === 'home' || !board.value) {
    await load()
  }
}
watch(() => [route.name, route.params.boardId, route.params.id], show, { immediate: true })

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
  <TopBar />

  <BoardList v-if="route.name === 'boards'" />

  <template v-else-if="state === 'ready' && board">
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

  <NewBoard v-else-if="state === 'no-board'" :create="createBoard" />

  <div v-else class="container notice">
    <p v-if="state === 'loading'">Loading…</p>
    <template v-else-if="state === 'missing'">
      <p>This board doesn't exist.</p>
      <RouterLink :to="{ name: 'boards' }">See all boards</RouterLink>
    </template>
    <template v-else>
      <p>Can't reach the API. Is <strong>pnkt-api</strong> running on port 8000?</p>
      <button class="btn-green" @click="show">Try again</button>
    </template>
  </div>

  <div v-if="error" class="toast" role="alert" @click="error = ''">{{ error }}</div>
</template>
