import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'pnkt-theme'

const stored = (): Theme => (localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light')

const theme = ref<Theme>(stored())
let changeTimer: ReturnType<typeof setTimeout> | undefined

watch(theme, (value) => {
  const root = document.documentElement
  root.classList.add('theme-changing')
  root.dataset.theme = value
  localStorage.setItem(STORAGE_KEY, value)
  clearTimeout(changeTimer)
  changeTimer = setTimeout(() => root.classList.remove('theme-changing'), 400)
})

/** The page theme: light (the original look) or dark (Catppuccin Mocha), remembered per browser. */
export function useTheme() {
  const toggle = () => (theme.value = theme.value === 'dark' ? 'light' : 'dark')
  return { theme, toggle }
}
