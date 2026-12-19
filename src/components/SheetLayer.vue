<script setup lang="ts">
import { type ComponentPublicInstance, nextTick, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import { useBoard } from '@/composables/useBoard'

/**
 * A page laid on top of the board as a sheet of paper (Basecamp 3 style),
 * with "← Back to the board" at its top left. Escape or a click beside it goes back.
 */
defineProps<{ labelledby?: string }>()

const router = useRouter()
const { boardRoute } = useBoard()
const backLink = useTemplateRef<ComponentPublicInstance>('backLink')

const close = () => router.push(boardRoute.value)

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  event.preventDefault()
  close()
}

onMounted(async () => {
  document.documentElement.classList.add('locked')
  document.addEventListener('keydown', onKeydown)
  await nextTick()
  if (!document.activeElement || document.activeElement === document.body) {
    ;(backLink.value?.$el as HTMLElement | undefined)?.focus()
  }
})
onBeforeUnmount(() => {
  document.documentElement.classList.remove('locked')
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="sheet-layer" @click.self="close">
    <div class="container" @click.self="close">
      <div class="sheet-stack">
        <article class="sheet" role="dialog" :aria-labelledby="labelledby">
          <nav class="sheet-nav">
            <RouterLink ref="backLink" :to="boardRoute" class="back-link">
              &larr; Back to the board
            </RouterLink>
            <slot name="nav" />
          </nav>
          <slot />
        </article>
      </div>
    </div>
  </div>
</template>
