import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import type { NewTicket } from '@/api/types'
import NewTicketCard from '@/components/NewTicketCard.vue'

const mountCard = (create = vi.fn<(input: NewTicket) => Promise<string | null>>()) =>
  mount(NewTicketCard, { props: { tags: ['Bug'], create }, attachTo: document.body })

describe('NewTicketCard', () => {
  it('is a ghost ticket with placeholders and no owner or actions', () => {
    const wrapper = mountCard()

    expect(wrapper.classes()).not.toContain('active')
    expect(wrapper.find('.title-input').attributes('placeholder')).toBe('Something to do…')
    expect(wrapper.find('.tag-input').attributes('placeholder')).toBe('Tag')
    expect(wrapper.find('textarea').exists()).toBe(false)
    expect(wrapper.find('.avatar').exists()).toBe(false)
    wrapper.unmount()
  })

  it('becomes a real ticket when the title is focused', async () => {
    const wrapper = mountCard()

    await wrapper.find('.title-input').trigger('focusin')

    expect(wrapper.classes()).toContain('active')
    expect(wrapper.find('.avatar').text()).toBe('OC')
    wrapper.unmount()
  })

  it('starts at the title whichever field is clicked first', async () => {
    const wrapper = mountCard()

    ;(wrapper.find('.tag-input').element as HTMLInputElement).focus()
    await wrapper.vm.$nextTick()

    expect(document.activeElement).toBe(wrapper.find('.title-input').element)
    expect(wrapper.find('.ticket-id').exists()).toBe(false)
    wrapper.unmount()
  })

  it('stays real while it holds a draft, even after losing focus', async () => {
    const wrapper = mountCard()

    await wrapper.find('.title-input').setValue('Fix the login')
    await wrapper.trigger('focusout', { relatedTarget: null })

    expect(wrapper.classes()).toContain('active')
    wrapper.unmount()
  })

  it('goes back to a ghost on Cancel', async () => {
    const wrapper = mountCard()
    await wrapper.find('.title-input').trigger('focusin')
    await wrapper.find('.title-input').setValue('Fix the login')

    await wrapper.find('.link-quiet').trigger('click')

    expect(wrapper.classes()).not.toContain('active')
    expect((wrapper.find('.title-input').element as HTMLInputElement).value).toBe('')
    wrapper.unmount()
  })

  it('goes back to a ghost on Escape', async () => {
    const wrapper = mountCard()
    await wrapper.find('.title-input').setValue('Fix the login')

    await wrapper.trigger('keydown', { key: 'Escape' })

    expect(wrapper.classes()).not.toContain('active')
    wrapper.unmount()
  })

  it('creates the ticket and goes back to a ghost', async () => {
    const create = vi.fn<(input: NewTicket) => Promise<string | null>>().mockResolvedValue(null)
    const wrapper = mountCard(create)

    await wrapper.find('.title-input').setValue('  Fix the login  ')
    await wrapper.find('.tag-input').setValue('Bug')
    await wrapper.trigger('submit')
    await flushPromises()

    expect(create).toHaveBeenCalledWith({ title: 'Fix the login', tag: 'Bug' })
    expect(wrapper.classes()).not.toContain('active')
    wrapper.unmount()
  })

  it('keeps what was typed when creating fails', async () => {
    const create = vi.fn<(input: NewTicket) => Promise<string | null>>().mockResolvedValue('The title has already been taken.')
    const wrapper = mountCard(create)

    await wrapper.find('.title-input').setValue('Fix the login')
    await wrapper.find('.tag-input').setValue('Bug')
    await wrapper.trigger('submit')
    await flushPromises()

    expect((wrapper.find('.title-input').element as HTMLInputElement).value).toBe('Fix the login')
    expect(wrapper.find('.ticket-error').text()).toBe('The title has already been taken.')
    wrapper.unmount()
  })

  it('shows a red label instead of creating when the title or tag is missing', async () => {
    const create = vi.fn<(input: NewTicket) => Promise<string | null>>()
    const wrapper = mountCard(create)

    await wrapper.find('.title-input').setValue('Fix the login')
    await wrapper.trigger('submit')

    expect(create).not.toHaveBeenCalled()
    expect(wrapper.find('.ticket-error').text()).toBe('Tag is required')
    expect(document.activeElement).toBe(wrapper.find('.tag-input').element)
    wrapper.unmount()
  })

  it('lets the label disappear once it has faded', async () => {
    const wrapper = mountCard()
    await wrapper.trigger('submit')
    expect(wrapper.find('.ticket-error').text()).toBe('Title and tag are required')

    await wrapper.find('.ticket-error').trigger('animationend')

    expect(wrapper.find('.ticket-error').exists()).toBe(false)
    wrapper.unmount()
  })
})
