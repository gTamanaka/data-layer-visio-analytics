import { describe, expect, it } from 'vitest'
import { cn } from '../utils'

describe('cn', () => {
  it('concatena classes simples', () => {
    expect(cn('a', 'b')).toBe('a b')
  })

  it('aplica condicionais do clsx', () => {
    expect(cn('a', false && 'b', 'c', null, undefined)).toBe('a c')
  })

  it('faz merge de conflitos do tailwind (twMerge)', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
    expect(cn('text-sm', 'text-lg')).toBe('text-lg')
  })

  it('preserva classes não conflitantes', () => {
    expect(cn('px-2', 'py-1', 'rounded')).toBe('px-2 py-1 rounded')
  })
})
