import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BoardHeader from '@/components/BoardHeader.vue'

const mountHeader = (description: string | null) =>
  mount(BoardHeader, { props: { title: 'PNKT', description }, attachTo: document.body })

describe('BoardHeader', () => {
  it('shows the board description under the title', () => {
    const wrapper = mountHeader('Everything we are building.')

    expect(wrapper.find('.board-subtitle').text()).toBe('Everything we are building.')
    wrapper.unmount()
  })

  it('shows a placeholder and no suggestions when there is no description', () => {
    const wrapper = mountHeader(null)

    expect(wrapper.find('.board-subtitle').attributes('data-placeholder')).toBe(
      'Add a short description of this board',
    )
    expect(wrapper.find('.suggestion').exists()).toBe(false)
    wrapper.unmount()
  })

  it('saves an edited description when it loses focus', async () => {
    const wrapper = mountHeader(null)
    const subtitle = wrapper.find('.board-subtitle')

    subtitle.element.textContent = '  Our studio roadmap  '
    await subtitle.trigger('blur')

    expect(wrapper.emitted('describe')?.[0]).toEqual(['Our studio roadmap'])
    wrapper.unmount()
  })

  it('clears the description when the line is emptied', async () => {
    const wrapper = mountHeader('Old text')
    const subtitle = wrapper.find('.board-subtitle')

    subtitle.element.textContent = '   '
    await subtitle.trigger('blur')

    expect(wrapper.emitted('describe')?.[0]).toEqual([null])
    wrapper.unmount()
  })

  it('puts the old text back on Escape', async () => {
    const wrapper = mountHeader('Old text')
    const subtitle = wrapper.find('.board-subtitle')
    ;(subtitle.element as HTMLElement).focus()

    subtitle.element.textContent = 'Half-typed'
    await subtitle.trigger('keydown', { key: 'Escape' })

    expect(subtitle.text()).toBe('Old text')
    expect(wrapper.emitted('describe')).toBeUndefined()
    wrapper.unmount()
  })
})
