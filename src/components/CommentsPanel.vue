<script setup lang="ts">
import { ref } from 'vue'
import type { Comment } from '@/api/types'
import { fmt, PEOPLE } from '@/format'
import UserAvatar from './UserAvatar.vue'

defineProps<{ comments: Comment[]; fresh: Set<number> }>()
const emit = defineEmits<{ add: [body: string] }>()

const draft = defineModel<string>('draft', { required: true })
const form = ref<HTMLFormElement>()

function submit() {
  const body = draft.value.trim()
  if (body) emit('add', body)
}
</script>

<template>
  <ol class="comments">
    <li v-for="comment in comments" :key="comment.id" :class="{ new: fresh.has(comment.id) }">
      <UserAvatar :who="comment.author" />
      <div>
        <div class="comment-head">
          <strong>{{ PEOPLE[comment.author] }}</strong>{{ fmt(comment.created_at) }}
        </div>
        <p class="comment-body">{{ comment.body }}</p>
      </div>
    </li>
    <li v-if="!comments.length" class="no-comments">No comments yet. Be the first to add one.</li>
  </ol>
  <form ref="form" class="composer" @submit.prevent="submit">
    <UserAvatar who="OC" />
    <div>
      <textarea
        v-model="draft"
        rows="3"
        placeholder="Write a comment…"
        @keydown.enter.meta.exact="form?.requestSubmit()"
        @keydown.enter.ctrl.exact="form?.requestSubmit()"
      ></textarea>
      <button type="submit" class="btn-green">Add comment</button>
    </div>
  </form>
</template>
