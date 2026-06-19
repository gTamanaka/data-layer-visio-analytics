import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge, badgeVariants } from '../badge'

describe('Badge', () => {
  it('renderiza como <span> por padrão', () => {
    const { container } = render(<Badge>novo</Badge>)
    const span = container.querySelector('span')!
    expect(span.getAttribute('data-slot')).toBe('badge')
    expect(span.getAttribute('data-variant')).toBe('default')
    expect(span.textContent).toBe('novo')
  })

  it('aplica variante via data-attr', () => {
    const { container } = render(<Badge variant="outline">x</Badge>)
    expect(container.querySelector('span')!.getAttribute('data-variant')).toBe(
      'outline',
    )
  })

  it('com asChild renderiza o filho ao invés do span', () => {
    const { container } = render(
      <Badge asChild>
        <a href="/y">y</a>
      </Badge>,
    )
    expect(container.querySelector('span')).toBeNull()
    expect(container.querySelector('a')!.getAttribute('data-slot')).toBe(
      'badge',
    )
  })

  it('badgeVariants retorna classes para variante secondary', () => {
    expect(typeof badgeVariants({ variant: 'secondary' })).toBe('string')
  })
})
