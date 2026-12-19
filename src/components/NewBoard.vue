<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'

const props = defineProps<{ create: (title: string) => Promise<boolean> }>()

const input = useTemplateRef<HTMLInputElement>('input')
const title = ref('')
const saving = ref(false)

onMounted(() => input.value?.focus())

async function submit() {
  const name = title.value.trim()
  if (!name || saving.value) return input.value?.focus()
  saving.value = true
  const created = await props.create(name)
  saving.value = false
  // On success the board replaces this screen; otherwise keep the name to try again...
  if (!created) input.value?.focus()
}
</script>

<template>
  <header class="new-board">
    <div class="container">
      <input
        ref="input"
        v-model="title"
        class="new-board-title"
        type="text"
        placeholder="Create a new board"
        aria-label="New board name"
        maxlength="255"
        autocomplete="off"
        spellcheck="false"
        :readonly="saving"
        @keydown.enter.prevent="submit"
        @keydown.esc="title = ''"
      />
      <p class="board-subtitle new-board-hint" :class="{ shown: title.trim() }">
        Press <kbd>Enter</kbd> to create it
      </p>
    </div>
  </header>
</template>
