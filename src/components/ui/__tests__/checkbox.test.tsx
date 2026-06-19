import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../checkbox'

describe('Checkbox', () => {
  it('renderiza com data-slot=checkbox', () => {
    const { container } = render(<Checkbox />)
    expect(container.querySelector('[data-slot="checkbox"]')).not.toBeNull()
  })

  it('chama onCheckedChange ao clicar', () => {
    const onChange = vi.fn()
    const { container } = render(<Checkbox onCheckedChange={onChange} />)
    fireEvent.click(container.querySelector('[data-slot="checkbox"]')!)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('encaminha className adicional', () => {
    const { container } = render(<Checkbox className="custom-cb" />)
    expect(
      container.querySelector('[data-slot="checkbox"]')!.className,
    ).toContain('custom-cb')
  })

  it('fica desabilitado quando disabled', () => {
    const { container } = render(<Checkbox disabled />)
    const cb = container.querySelector('[data-slot="checkbox"]') as HTMLElement
    expect(cb.hasAttribute('disabled')).toBe(true)
  })
})
