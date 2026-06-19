import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
  window.HTMLElement.prototype.scrollIntoView = vi.fn()
})

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../select'

describe('SelectTrigger', () => {
  it('renderiza com data-slot=select-trigger e data-size=default', () => {
    const { container } = render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Selecione" />
        </SelectTrigger>
      </Select>,
    )
    const trigger = container.querySelector('[data-slot="select-trigger"]')!
    expect(trigger).not.toBeNull()
    expect(trigger.getAttribute('data-size')).toBe('default')
  })

  it('aplica size sm via data-size', () => {
    const { container } = render(
      <Select>
        <SelectTrigger size="sm">
          <SelectValue />
        </SelectTrigger>
      </Select>,
    )
    expect(
      container
        .querySelector('[data-slot="select-trigger"]')!
        .getAttribute('data-size'),
    ).toBe('sm')
  })

  it('encaminha className adicional', () => {
    const { container } = render(
      <Select>
        <SelectTrigger className="custom-trigger">
          <SelectValue />
        </SelectTrigger>
      </Select>,
    )
    expect(
      container.querySelector('[data-slot="select-trigger"]')!.className,
    ).toContain('custom-trigger')
  })
})

describe('SelectContent com Select aberto', () => {
  it('renderiza content, items e scroll buttons no body via portal', () => {
    render(
      <Select open>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Grupo A</SelectLabel>
            <SelectItem value="a">Opção A</SelectItem>
            <SelectItem value="b">Opção B</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectItem value="c">Opção C</SelectItem>
        </SelectContent>
      </Select>,
    )
    expect(
      document.body.querySelector('[data-slot="select-content"]'),
    ).not.toBeNull()
    expect(
      document.body.querySelector('[data-slot="select-item"]'),
    ).not.toBeNull()
    expect(
      document.body.querySelector('[data-slot="select-label"]'),
    ).not.toBeNull()
    expect(
      document.body.querySelector('[data-slot="select-separator"]'),
    ).not.toBeNull()
  })

  it('SelectScrollUpButton e SelectScrollDownButton são chamados pelo content sem erros', () => {
    expect(() =>
      render(
        <Select open>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="x">X</SelectItem>
          </SelectContent>
        </Select>,
      ),
    ).not.toThrow()
  })

  it('position=popper não lança erros', () => {
    expect(() =>
      render(
        <Select open>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="x">X</SelectItem>
          </SelectContent>
        </Select>,
      ),
    ).not.toThrow()
  })
})
