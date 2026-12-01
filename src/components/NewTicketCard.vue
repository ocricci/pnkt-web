<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import type { NewTicket } from '@/api/types'
import TagInput from './TagInput.vue'
import UserAvatar from './UserAvatar.vue'

const props = defineProps<{
  tags: string[]
  /** Resolves to null once created, or to the reason it couldn't be. */
  create: (input: NewTicket) => Promise<string | null>
}>()

const card = useTemplateRef<HTMLElement>('card')
const titleInput = useTemplateRef<HTMLInputElement>('titleInput')
const tagInput = useTemplateRef<InstanceType<typeof TagInput>>('tagInput')

const form = reactive({ title: '', tag: '' })
const focused = ref(false)
const saving = ref(false)
const error = ref<{ message: string; key: number } | null>(null)

function fail(message: string) {
  error.value = { message, key: (error.value?.key ?? 0) + 1 }
}

// A ghost until someone focuses it or types in it; a draft keeps it real...
const active = computed(() => focused.value || Object.values(form).some((v) => v.trim()))

// Coming out of the ghost state always starts at the title, whichever field was clicked...
function onFocusIn(event: FocusEvent) {
  const wasGhost = !active.value
  focused.value = true
  if (wasGhost && event.target !== titleInput.value) titleInput.value?.focus()
}

function onFocusOut(event: FocusEvent) {
  if (!card.value?.contains(event.relatedTarget as Node | null)) focused.value = false
}

function focusTitle(event: MouseEvent) {
  if ((event.target as Element).closest('input, textarea, button')) return
  event.preventDefault() // otherwise the browser moves focus back to the page...
  titleInput.value?.focus()
}

function cancel() {
  Object.assign(form, { title: '', tag: '' })
  ;(document.activeElement as HTMLElement | null)?.blur()
  focused.value = false
}

function missing(): string | null {
  const title = !form.title.trim()
  const tag = !form.tag.trim()
  if (title && tag) return 'Title and tag are required'
  if (title) return 'Title is required'
  if (tag) return 'Tag is required'
  return null
}

async function submit() {
  if (saving.value) return

  const problem = missing()
  if (problem) {
    fail(problem)
    ;(form.title.trim() ? tagInput : titleInput).value?.focus()
    return
  }

  saving.value = true
  const failure = await props.create({
    title: form.title.trim(),
    tag: form.tag.trim(),
  })
  saving.value = false

  if (failure) fail(failure)
  else cancel()
}
</script>

<template>
  <form
    ref="card"
    class="card new-ticket"
    novalidate
    :class="{ active }"
    @submit.prevent="submit"
    @keydown.esc="cancel"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @mousedown="focusTitle"
  >
    <span
      v-if="error"
      :key="error.key"
      class="ticket-error"
      role="alert"
      @animationend="error = null"
    >
      {{ error.message }}
    </span>
    <div class="card-top">
      <TagInput ref="tagInput" v-model="form.tag" :tags="tags" />
    </div>
    <input
      ref="titleInput"
      v-model="form.title"
      class="title-input"
      placeholder="Something to do…"
      aria-label="New ticket title"
      maxlength="255"
    />
    <div v-if="active" class="card-bottom">
      <UserAvatar who="OC" title="Assignee" />
      <div class="form-actions">
        <button type="button" class="link-quiet" @click="cancel">Cancel</button>
        <button type="submit" class="btn-green" :disabled="saving">Add ticket</button>
      </div>
    </div>
  </form>
</template>
