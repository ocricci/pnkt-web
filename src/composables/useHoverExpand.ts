import { onBeforeUnmount, ref } from 'vue'

const HOVER_DELAY = 1000

/**
 * Expand a card only after the cursor rests on it for a second, but never while
 * the cursor is on one of its actions; leaving the actions restarts the wait.
 */
export function useHoverExpand() {
  const expanded = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const start = () => {
    clearTimeout(timer)
    timer = setTimeout(() => (expanded.value = true), HOVER_DELAY)
  }
  const stop = () => clearTimeout(timer)

  onBeforeUnmount(stop)

  return {
    expanded,
    cardEvents: {
      mouseenter: start,
      mouseleave: () => {
        stop()
        expanded.value = false
      },
    },
    actionEvents: {
      mouseenter: stop,
      mouseleave: () => {
        if (!expanded.value) start()
      },
    },
  }
}
