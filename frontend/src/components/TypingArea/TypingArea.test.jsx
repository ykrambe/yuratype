import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { TypingArea } from './TypingArea'

const baseChars = 'hello'.split('').map((char, i) => ({
  char,
  status: i === 0 ? 'correct' : i === 1 ? 'incorrect' : 'pending',
}))

describe('TypingArea', () => {
  it('renders all characters from chars prop', () => {
    render(
      <TypingArea
        chars={baseChars}
        typed="hx"
        elapsedMs={0}
        status="typing"
        onInput={vi.fn()}
      />
    )
    expect(screen.getByText('h')).toBeInTheDocument()
    expect(screen.getByText('e')).toBeInTheDocument()
    expect(screen.getAllByText('l').length).toBeGreaterThan(0)
  })

  it('does not show timer when status is idle', () => {
    render(
      <TypingArea
        chars={baseChars}
        typed=""
        elapsedMs={0}
        status="idle"
        onInput={vi.fn()}
      />
    )
    expect(screen.queryByTestId('timer')).not.toBeInTheDocument()
  })

  it('shows timer when status is typing', () => {
    render(
      <TypingArea
        chars={baseChars}
        typed="h"
        elapsedMs={4200}
        status="typing"
        onInput={vi.fn()}
      />
    )
    expect(screen.getByTestId('timer')).toBeInTheDocument()
    expect(screen.getByTestId('timer').textContent).toBe('00:04.2')
  })

  it('calls onInput when user types', async () => {
    const user = userEvent.setup()
    const onInput = vi.fn()
    render(
      <TypingArea
        chars={baseChars}
        typed=""
        elapsedMs={0}
        status="idle"
        onInput={onInput}
      />
    )
    const input = screen.getByRole('textbox', { hidden: true })
    await user.type(input, 'h')
    expect(onInput).toHaveBeenCalled()
  })
})
