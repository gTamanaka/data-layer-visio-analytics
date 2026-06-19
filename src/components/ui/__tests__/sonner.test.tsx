import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light' }),
}))

import { Toaster } from '../sonner'

describe('Toaster', () => {
  it('monta sem erros', () => {
    expect(() => render(<Toaster />)).not.toThrow()
  })

  it('aceita props extras sem errar', () => {
    expect(() => render(<Toaster position="top-right" />)).not.toThrow()
  })
})
