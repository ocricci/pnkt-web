import { onScopeDispose, ref } from 'vue'

const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
let users = 0

/** A clock shared by every component, ticking once a minute so ages stay fresh. */
export function useNow() {
  if (users++ === 0) timer = setInterval(() => (now.value = Date.now()), 60_000)

  onScopeDispose(() => {
    if (--users === 0) clearInterval(timer)
  })
  return now
}
