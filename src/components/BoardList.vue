<script setup lang="ts">
import { nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api/client'
import type { BoardSummary } from '@/api/types'

const router = useRouter()

const boards = ref<BoardSummary[]>([])
const state = ref<'loading' | 'ready' | 'offline'>('loading')

async function load() {
  try {
    boards.value = await api.boards()
    state.value = 'ready'
  } catch {
    state.value = 'offline'
  }
}
onMounted(load)

// The last box is a ghost "New board" box; clicking it turns it into a name input...
const creating = ref(false)
const name = ref('')
const saving = ref(false)
const error = ref('')
const input = useTemplateRef<HTMLInputElement>('input')

async function startCreating() {
  creating.value = true
  await nextTick()
  input.value?.focus()
}

function stopCreating() {
  creating.value = false
  name.value = ''
  error.value = ''
}

async function create() {
  const title = name.value.trim()
  if (!title) return stopCreating()
  if (saving.value) return
  saving.value = true
  error.value = ''
  try {
    const board = await api.createBoard(title)
    await router.push({ name: 'board', params: { boardId: board.id } })
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
    input.value?.focus()
  } finally {
    saving.value = false
  }
}

// Leaving an empty input puts the ghost back; a typed name stays until Esc...
function onBlur() {
  if (!name.value.trim() && !saving.value) stopCreating()
}
</script>

<template>
  <header>
    <div class="container">
      <h1 class="board-title page-title">Boards</h1>
    </div>
  </header>

  <main class="container board-list">
    <p v-if="state === 'loading'" class="notice">Loading…</p>
    <div v-else-if="state === 'offline'" class="notice">
      <p>Can't reach the API.</p>
      <button class="btn-green" @click="load">Try again</button>
    </div>

    <template v-else>
      <RouterLink
        v-for="board in boards"
        :key="board.id"
        :to="{ name: 'board', params: { boardId: board.id } }"
        class="board-box"
      >
        <h2>{{ board.title }}</h2>
        <p v-if="board.description" class="board-box-description">{{ board.description }}</p>
        <p class="board-box-counts">
          <span>{{ board.todo_count }} to do</span>
          <span>·</span>
          <span>{{ board.progress_count }} in progress</span>
        </p>
      </RouterLink>

      <div v-if="creating" class="board-box new-board-box active">
        <input
          ref="input"
          v-model="name"
          type="text"
          placeholder="Name the new board"
          aria-label="New board name"
          maxlength="255"
          autocomplete="off"
          spellcheck="false"
          :readonly="saving"
          @keydown.enter.prevent="create"
          @keydown.esc="stopCreating"
          @blur="onBlur"
        />
        <p v-if="error" class="new-board-error" role="alert">{{ error }}</p>
        <p v-else class="board-box-counts">Press <kbd>Enter</kbd> to create it, <kbd>Esc</kbd> to cancel</p>
      </div>
      <button v-else type="button" class="board-box new-board-box" @click="startCreating">
        <span aria-hidden="true">+</span> New board
      </button>
    </template>
  </main>
</template>
