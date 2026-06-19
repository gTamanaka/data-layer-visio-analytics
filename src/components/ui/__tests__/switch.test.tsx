import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from '../switch'

describe('Switch', () => {
  it('renderiza com data-slot=switch e data-size=default', () => {
    const { container } = render(<Switch />)
    const sw = container.querySelector('[data-slot="switch"]')!
    expect(sw).not.toBeNull()
    expect(sw.getAttribute('data-size')).toBe('default')
  })

  it('aplica size sm via data-size', () => {
    const { container } = render(<Switch size="sm" />)
    expect(
      container
        .querySelector('[data-slot="switch"]')!
        .getAttribute('data-size'),
    ).toBe('sm')
  })

  it('encaminha className adicional', () => {
    const { container } = render(<Switch className="custom-sw" />)
    expect(
      container.querySelector('[data-slot="switch"]')!.className,
    ).toContain('custom-sw')
  })

  it('chama onCheckedChange ao clicar', () => {
    const onChange = vi.fn()
    const { container } = render(<Switch onCheckedChange={onChange} />)
    fireEvent.click(container.querySelector('[data-slot="switch"]')!)
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
