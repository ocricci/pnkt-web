<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from 'vue'

const props = defineProps<{ title: string; description: string | null }>()
const emit = defineEmits<{ rename: [title: string]; describe: [description: string | null] }>()

const heading = useTemplateRef<HTMLHeadingElement>('heading')
const subtitle = useTemplateRef<HTMLParagraphElement>('subtitle')

// contenteditable is left alone while focused so typing isn't overwritten...
function sync() {
  if (heading.value && document.activeElement !== heading.value) {
    heading.value.textContent = props.title
  }
  if (subtitle.value && document.activeElement !== subtitle.value) {
    subtitle.value.textContent = props.description ?? ''
  }
}
onMounted(sync)
watch(() => [props.title, props.description], sync)

function commitTitle() {
  const title = heading.value?.textContent?.trim() ?? ''
  if (title && title !== props.title) emit('rename', title)
  else sync()
}

function commitDescription() {
  const description = subtitle.value?.textContent?.trim() || null
  if (description !== props.description) emit('describe', description)
  if (subtitle.value && !description) subtitle.value.textContent = ''
}

function revert(el: HTMLElement | null, value: string | null) {
  if (!el) return
  el.textContent = value ?? ''
  el.blur()
}
</script>

<template>
  <header>
    <div class="container">
      <h1
        ref="heading"
        class="board-title"
        contenteditable="true"
        spellcheck="false"
        title="Click to rename"
        @keydown.enter.prevent="heading?.blur()"
        @keydown.esc="revert(heading, title)"
        @blur="commitTitle"
      ></h1>
      <div>
        <p
          ref="subtitle"
          class="board-subtitle"
          contenteditable="true"
          spellcheck="false"
          role="textbox"
          aria-label="Board description"
          data-placeholder="Add a short description of this board"
          title="Click to edit the description"
          @keydown.enter.prevent="subtitle?.blur()"
          @keydown.esc="revert(subtitle, description)"
          @blur="commitDescription"
        ></p>
      </div>
    </div>
  </header>
</template>
