import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from './App'
import * as sentencesModule from './data/sentences'

beforeEach(() => {
  vi.spyOn(sentencesModule, 'getRandomSentence').mockReturnValue('hi')
  vi.stubGlobal('requestAnimationFrame', vi.fn().mockReturnValue(1))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('App', () => {
  it('renders the header', () => {
    render(<MemoryRouter><App /></MemoryRouter>)
    expect(screen.getByText('YuraType')).toBeInTheDocument()
  })

  it('shows TypingArea initially', () => {
    render(<MemoryRouter><App /></MemoryRouter>)
    expect(screen.getByRole('textbox', { hidden: true })).toBeInTheDocument()
  })

  it('shows Results after completing the sentence', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><App /></MemoryRouter>)
    const input = screen.getByRole('textbox', { hidden: true })
    await user.type(input, 'hi')
    expect(screen.getByText('WPM')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('returns to typing view after clicking Try again', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><App /></MemoryRouter>)
    const input = screen.getByRole('textbox', { hidden: true })
    await user.type(input, 'hi')
    await user.click(screen.getByRole('button', { name: /try again/i }))
    expect(screen.getByRole('textbox', { hidden: true })).toBeInTheDocument()
    expect(screen.queryByText('WPM')).not.toBeInTheDocument()
  })
})
