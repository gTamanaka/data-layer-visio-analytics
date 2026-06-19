import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Textarea } from '../textarea'

describe('Textarea', () => {
  it('renderiza <textarea> com data-slot=textarea', () => {
    const { container } = render(<Textarea />)
    const ta = container.querySelector('textarea')!
    expect(ta.getAttribute('data-slot')).toBe('textarea')
  })

  it('encaminha className adicional', () => {
    const { container } = render(<Textarea className="custom-ta" />)
    expect(container.querySelector('textarea')!.className).toContain(
      'custom-ta',
    )
  })

  it('aceita value/onChange controlado', () => {
    let value = ''
    const handle = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      value = e.target.value
    }
    const { container } = render(<Textarea value="" onChange={handle} />)
    fireEvent.change(container.querySelector('textarea')!, {
      target: { value: 'texto digitado' },
    })
    expect(value).toBe('texto digitado')
  })

  it('aceita placeholder', () => {
    const { container } = render(<Textarea placeholder="Digite aqui" />)
    expect(
      container.querySelector('textarea')!.getAttribute('placeholder'),
    ).toBe('Digite aqui')
  })

  it('fica desabilitado quando disabled', () => {
    const { container } = render(<Textarea disabled />)
    expect(
      (container.querySelector('textarea') as HTMLTextAreaElement).disabled,
    ).toBe(true)
  })
})
