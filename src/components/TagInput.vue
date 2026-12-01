<script setup lang="ts">
import { useTemplateRef } from 'vue'

/**
 * A tag field with inline autocomplete: while typing, the rest of the first matching
 * existing tag is filled in and selected. Keep typing to ignore it, Tab or → to accept it,
 * Backspace to drop it.
 */
const props = defineProps<{ tags: string[] }>()
const model = defineModel<string>({ required: true })
const input = useTemplateRef<HTMLInputElement>('input')

function onInput(event: Event) {
  const el = event.target as HTMLInputElement
  const typed = el.value
  model.value = typed

  const inserting = (event as InputEvent).inputType?.startsWith('insert') ?? false
  if (!inserting || !typed) return

  const match = props.tags.find(
    (tag) => tag.length > typed.length && tag.toLowerCase().startsWith(typed.toLowerCase()),
  )
  if (!match) return

  el.value = match // the tag's own spelling, so the same tag isn't created twice...
  el.setSelectionRange(typed.length, match.length)
  model.value = match
}

defineExpose({ focus: () => input.value?.focus(), el: input })
</script>

<template>
  <input
    ref="input"
    :value="model"
    class="tag-input"
    placeholder="Tag"
    aria-label="Tag"
    aria-autocomplete="inline"
    autocomplete="off"
    spellcheck="false"
    maxlength="50"
    @input="onInput"
  />
</template>
