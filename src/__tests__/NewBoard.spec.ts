import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import NewBoard from '@/components/NewBoard.vue'

const mountNewBoard = (create = vi.fn().mockResolvedValue(true)) => ({
  create,
  wrapper: mount(NewBoard, { props: { create }, attachTo: document.body }),
})

describe('NewBoard', () => {
  it('shows a focused input asking for the board name', () => {
    const { wrapper } = mountNewBoard()
    const input = wrapper.find('input')

    expect(input.attributes('placeholder')).toBe('Create a new board')
    expect(document.activeElement).toBe(input.element)
    wrapper.unmount()
  })

  it('creates the board with the trimmed name on Enter', async () => {
    const { wrapper, create } = mountNewBoard()
    const input = wrapper.find('input')

    await input.setValue('  Studio roadmap  ')
    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(create).toHaveBeenCalledWith('Studio roadmap')
    wrapper.unmount()
  })

  it('does nothing with an empty name', async () => {
    const { wrapper, create } = mountNewBoard()
    const input = wrapper.find('input')

    await input.setValue('   ')
    await input.trigger('keydown', { key: 'Enter' })

    expect(create).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('keeps the name when creating fails', async () => {
    const { wrapper } = mountNewBoard(vi.fn().mockResolvedValue(false))
    const input = wrapper.find('input')

    await input.setValue('Studio roadmap')
    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(input.element.value).toBe('Studio roadmap')
    expect(input.attributes('readonly')).toBeUndefined()
    wrapper.unmount()
  })

  it('clears the name on Escape', async () => {
    const { wrapper } = mountNewBoard()
    const input = wrapper.find('input')

    await input.setValue('Studio roadmap')
    await input.trigger('keydown', { key: 'Escape' })

    expect(input.element.value).toBe('')
    wrapper.unmount()
  })
})
