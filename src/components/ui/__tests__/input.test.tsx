import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input } from '../input'

describe('Input', () => {
  it('renderiza <input> com data-slot=input', () => {
    const { container } = render(<Input />)
    const input = container.querySelector('input')!
    expect(input.getAttribute('data-slot')).toBe('input')
  })

  it('passa type via prop', () => {
    const { container } = render(<Input type="email" />)
    expect(container.querySelector('input')!.getAttribute('type')).toBe('email')
  })

  it('encaminha className adicional', () => {
    const { container } = render(<Input className="custom-x" />)
    const cls = container.querySelector('input')!.className
    expect(cls).toContain('custom-x')
  })

  it('aceita value/onChange controlado', () => {
    let value = ''
    const handle = (e: React.ChangeEvent<HTMLInputElement>) => {
      value = e.target.value
    }
    const { container } = render(<Input value="" onChange={handle} />)
    fireEvent.change(container.querySelector('input')!, {
      target: { value: 'abc' },
    })
    expect(value).toBe('abc')
  })
})
