import { computed, ref } from 'vue'
import { api } from '@/api/client'
import type { BoardChanges, BoardView, NewTicket, TicketStatus } from '@/api/types'

// One board for the whole app, shared by the board and the ticket pages...
const board = ref<BoardView | null>(null)
const state = ref<'loading' | 'ready' | 'no-board' | 'offline'>('loading')
const error = ref('')

const tags = computed(() =>
  [...new Set(board.value?.columns.flatMap((c) => c.tickets.map((t) => t.tag)) ?? [])].sort(),
)

async function load() {
  try {
    const [first] = await api.boards()
    if (!first) {
      state.value = 'no-board'
      return
    }
    board.value = await api.board(first.id)
    state.value = 'ready'
  } catch {
    state.value = 'offline'
  }
}

async function refresh() {
  if (board.value) board.value = await api.board(board.value.id)
}

/** Runs an action, showing its error in the toast; resolves to whether it worked. */
async function run(action: () => Promise<unknown>): Promise<boolean> {
  error.value = ''
  try {
    await action()
    return true
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
    return false
  }
}

const createBoard = () =>
  run(async () => {
    await api.createBoard('Product Roadmap')
    await load()
  })

const updateBoard = (changes: BoardChanges) =>
  run(async () => {
    if (!board.value) return
    const { title, description } = await api.updateBoard(board.value.id, changes)
    board.value = { ...board.value, title, description }
  })

const moveTicket = (ticketId: number, to: TicketStatus) =>
  run(async () => {
    await api.moveTicket(ticketId, to)
    await refresh()
  })

/** Creates a ticket on the board; resolves to its id, or to the reason it couldn't be. */
async function createTicket(input: NewTicket): Promise<{ id: number } | { error: string }> {
  if (!board.value) return { error: 'No board to add the ticket to' }
  try {
    const ticket = await api.createTicket(board.value.id, input)
    await refresh()
    return { id: ticket.id }
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) }
  }
}

const deleteTicket = (id: number) =>
  run(async () => {
    await api.deleteTicket(id)
    await refresh()
  })

export function useBoard() {
  return {
    board,
    state,
    error,
    tags,
    load,
    refresh,
    run,
    createBoard,
    updateBoard,
    moveTicket,
    createTicket,
    deleteTicket,
  }
}
