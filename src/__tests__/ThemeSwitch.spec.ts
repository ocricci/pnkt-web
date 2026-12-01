import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ThemeSwitch from '@/components/ThemeSwitch.vue'

describe('ThemeSwitch', () => {
  it('switches between the light and the Catppuccin dark theme and remembers it', async () => {
    const wrapper = mount(ThemeSwitch)
    expect(wrapper.attributes('aria-checked')).toBe('false')
    expect(wrapper.find('.sun').classes()).toContain('on')

    await wrapper.trigger('click')

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('pnkt-theme')).toBe('dark')
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.find('.moon').classes()).toContain('on')

    await wrapper.trigger('click')

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('pnkt-theme')).toBe('light')
  })
})
