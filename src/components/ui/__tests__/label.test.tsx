import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Label } from '../label'

describe('Label', () => {
  it('renderiza como <label> com data-slot=label', () => {
    const { container } = render(<Label>Nome</Label>)
    const label = container.querySelector('label')!
    expect(label.getAttribute('data-slot')).toBe('label')
  })

  it('renderiza o texto filho', () => {
    const { container } = render(<Label>E-mail</Label>)
    expect(container.querySelector('label')!.textContent).toBe('E-mail')
  })

  it('encaminha className adicional', () => {
    const { container } = render(<Label className="custom-label">X</Label>)
    expect(container.querySelector('label')!.className).toContain(
      'custom-label',
    )
  })

  it('encaminha htmlFor para associar com input', () => {
    const { container } = render(<Label htmlFor="campo">Campo</Label>)
    expect(container.querySelector('label')!.getAttribute('for')).toBe('campo')
  })
})
