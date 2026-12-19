<script setup lang="ts">
import { nextTick, onMounted, reactive, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import { useBoard } from '@/composables/useBoard'
import SheetLayer from './SheetLayer.vue'
import TagInput from './TagInput.vue'

const router = useRouter()
const { tags, boardRoute, createTicket } = useBoard()

const form = reactive({ title: '', tag: '' })
const saving = ref(false)
const error = ref<{ message: string; key: number } | null>(null)
const titleInput = useTemplateRef<HTMLInputElement>('titleInput')
const tagInput = useTemplateRef<InstanceType<typeof TagInput>>('tagInput')

onMounted(async () => {
  await nextTick()
  titleInput.value?.focus()
})

function fail(message: string) {
  error.value = { message, key: (error.value?.key ?? 0) + 1 }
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
  const result = await createTicket({ title: form.title.trim(), tag: form.tag.trim() })
  saving.value = false

  if ('error' in result) fail(result.error)
  else await router.replace({ name: 'ticket', params: { id: result.id }, state: { created: true } })
}
</script>

<template>
  <SheetLayer labelledby="newTicketHeading">
    <form class="new-ticket-page" novalidate @submit.prevent="submit">
      <h2 id="newTicketHeading" class="visually-hidden">New ticket</h2>
      <span
        v-if="error"
        :key="error.key"
        class="ticket-error"
        role="alert"
        @animationend="error = null"
      >
        {{ error.message }}
      </span>
      <div class="sheet-head">
        <span class="ticket-id">New ticket</span>
        <TagInput ref="tagInput" v-model="form.tag" :tags="tags" />
      </div>
      <input
        ref="titleInput"
        v-model="form.title"
        class="sheet-title title-input"
        placeholder="Title"
        aria-label="Title"
        maxlength="255"
      />
      <div class="editor-actions">
        <button type="submit" class="btn-green" :disabled="saving">Create ticket</button>
        <RouterLink :to="boardRoute" class="link-quiet">Cancel</RouterLink>
      </div>
    </form>
  </SheetLayer>
</template>
