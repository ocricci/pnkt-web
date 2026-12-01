import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TagInput from '@/components/TagInput.vue'

function type(el: HTMLInputElement, value: string, inputType = 'insertText') {
  el.value = value
  el.dispatchEvent(new InputEvent('input', { inputType }))
}

const lastValue = (wrapper: { emitted: (e: string) => unknown[][] | undefined }) => {
  const events = wrapper.emitted('update:modelValue') ?? []
  return events[events.length - 1]
}

describe('TagInput', () => {
  it('fills in the rest of a matching tag and selects it', async () => {
    const wrapper = mount(TagInput, { props: { tags: ['web', 'Backend'], modelValue: '' } })
    const el = wrapper.find('input').element as HTMLInputElement

    type(el, 'w')

    expect(el.value).toBe('web')
    expect([el.selectionStart, el.selectionEnd]).toEqual([1, 3])
    expect(lastValue(wrapper)).toEqual(['web'])
  })

  it('uses the existing spelling of the tag', async () => {
    const wrapper = mount(TagInput, { props: { tags: ['Backend'], modelValue: '' } })
    const el = wrapper.find('input').element as HTMLInputElement

    type(el, 'ba')

    expect(el.value).toBe('Backend')
    expect(lastValue(wrapper)).toEqual(['Backend'])
  })

  it('does not complete while deleting', async () => {
    const wrapper = mount(TagInput, { props: { tags: ['web'], modelValue: 'web' } })
    const el = wrapper.find('input').element as HTMLInputElement

    type(el, 'w', 'deleteContentBackward')

    expect(el.value).toBe('w')
    expect(lastValue(wrapper)).toEqual(['w'])
  })

  it('leaves new tags alone', async () => {
    const wrapper = mount(TagInput, { props: { tags: ['web'], modelValue: '' } })
    const el = wrapper.find('input').element as HTMLInputElement

    type(el, 'design')

    expect(el.value).toBe('design')
  })

  it('is a plain field, without a dropdown list', () => {
    const wrapper = mount(TagInput, { props: { tags: ['web'], modelValue: '' } })

    expect(wrapper.find('input').attributes('list')).toBeUndefined()
    expect(wrapper.find('input').attributes('aria-autocomplete')).toBe('inline')
  })
})
