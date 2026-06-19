import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useIsMobile } from '../use-mobile'

type ChangeListener = (e: { matches: boolean }) => void

function installMatchMedia() {
  const listeners = new Set<ChangeListener>()
  const mql = {
    matches: false,
    addEventListener: (_evt: string, cb: ChangeListener) => {
      listeners.add(cb)
    },
    removeEventListener: (_evt: string, cb: ChangeListener) => {
      listeners.delete(cb)
    },
    dispatch: () => {
      for (const cb of listeners) cb({ matches: mql.matches })
    },
  }
  window.matchMedia = vi.fn(() => mql) as unknown as typeof window.matchMedia
  return { mql, listeners }
}

function setInnerWidth(value: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value,
  })
}

beforeEach(() => {
  installMatchMedia()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useIsMobile', () => {
  it('retorna true quando innerWidth < 768', () => {
    setInnerWidth(500)
    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(true)
  })

  it('retorna false quando innerWidth >= 768', () => {
    setInnerWidth(1024)
    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)
  })

  it('atualiza quando o matchMedia dispara change', () => {
    setInnerWidth(1024)
    const { mql } = installMatchMedia()
    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(false)

    act(() => {
      setInnerWidth(500)
      mql.dispatch()
    })

    expect(result.current).toBe(true)
  })
})
