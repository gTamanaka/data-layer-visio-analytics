import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('#/paraglide/messages.js', () => ({
  m: {
    home_title: () => 'Título',
    home_description: () => 'Descrição',
  },
}))

import { Home } from '../home'

describe('Home', () => {
  it('renderiza título, descrição e botão', () => {
    const { container } = render(<Home />)
    expect(container.querySelector('h1')!.textContent).toBe('Título')
    expect(container.querySelector('p')!.textContent).toBe('Descrição')
    expect(container.querySelector('button')).toBeTruthy()
  })
})
