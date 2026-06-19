import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RadioGroup, RadioGroupItem } from '../radio-group'

describe('RadioGroup', () => {
  it('renderiza com data-slot=radio-group', () => {
    const { container } = render(<RadioGroup />)
    expect(container.querySelector('[data-slot="radio-group"]')).not.toBeNull()
  })

  it('encaminha className adicional', () => {
    const { container } = render(<RadioGroup className="custom-rg" />)
    expect(
      container.querySelector('[data-slot="radio-group"]')!.className,
    ).toContain('custom-rg')
  })
})

describe('RadioGroupItem', () => {
  it('renderiza com data-slot=radio-group-item dentro do grupo', () => {
    const { container } = render(
      <RadioGroup>
        <RadioGroupItem value="a" />
      </RadioGroup>,
    )
    expect(
      container.querySelector('[data-slot="radio-group-item"]'),
    ).not.toBeNull()
  })

  it('aceita valor via prop value', () => {
    const { container } = render(
      <RadioGroup>
        <RadioGroupItem value="opcao-1" />
      </RadioGroup>,
    )
    const item = container.querySelector('[data-slot="radio-group-item"]')!
    expect(item.getAttribute('value')).toBe('opcao-1')
  })

  it('encaminha className adicional', () => {
    const { container } = render(
      <RadioGroup>
        <RadioGroupItem value="x" className="custom-ri" />
      </RadioGroup>,
    )
    expect(
      container.querySelector('[data-slot="radio-group-item"]')!.className,
    ).toContain('custom-ri')
  })
})
