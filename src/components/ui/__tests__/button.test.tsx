import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button, buttonVariants } from '../button'

describe('Button', () => {
  it('renderiza como <button> por padrão', () => {
    const { container } = render(<Button>Ok</Button>)
    const btn = container.querySelector('button')
    expect(btn).not.toBeNull()
    expect(btn?.getAttribute('data-slot')).toBe('button')
    expect(btn?.getAttribute('data-variant')).toBe('default')
    expect(btn?.getAttribute('data-size')).toBe('default')
    expect(btn?.textContent).toBe('Ok')
  })

  it('aplica variante e size customizados via data-attrs', () => {
    const { container } = render(
      <Button variant="destructive" size="sm">
        X
      </Button>,
    )
    const btn = container.querySelector('button')!
    expect(btn.getAttribute('data-variant')).toBe('destructive')
    expect(btn.getAttribute('data-size')).toBe('sm')
  })

  it('com asChild renderiza o filho ao invés de <button>', () => {
    const { container } = render(
      <Button asChild>
        <a href="/x">link</a>
      </Button>,
    )
    expect(container.querySelector('button')).toBeNull()
    const a = container.querySelector('a')!
    expect(a.getAttribute('href')).toBe('/x')
    expect(a.getAttribute('data-slot')).toBe('button')
  })

  it('dispara onClick', () => {
    const onClick = vi.fn()
    const { container } = render(<Button onClick={onClick}>click</Button>)
    fireEvent.click(container.querySelector('button')!)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('buttonVariants retorna string de classes', () => {
    expect(typeof buttonVariants({ variant: 'outline', size: 'lg' })).toBe(
      'string',
    )
  })
})
