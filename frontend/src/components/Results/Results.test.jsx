import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Results } from './Results'

const mockResults = { wpm: 72, cpm: 360, accuracy: 96, timeSeconds: 8.3 }

describe('Results', () => {
  it('renders WPM value', () => {
    render(<Results results={mockResults} onReset={vi.fn()} />)
    expect(screen.getByText('72')).toBeInTheDocument()
    expect(screen.getByText('WPM')).toBeInTheDocument()
  })

  it('renders CPM value', () => {
    render(<Results results={mockResults} onReset={vi.fn()} />)
    expect(screen.getByText('360')).toBeInTheDocument()
    expect(screen.getByText('CPM')).toBeInTheDocument()
  })

  it('renders accuracy with % suffix', () => {
    render(<Results results={mockResults} onReset={vi.fn()} />)
    expect(screen.getByText('96%')).toBeInTheDocument()
    expect(screen.getByText('ACC')).toBeInTheDocument()
  })

  it('renders time with s suffix', () => {
    render(<Results results={mockResults} onReset={vi.fn()} />)
    expect(screen.getByText('8.3s')).toBeInTheDocument()
    expect(screen.getByText('TIME')).toBeInTheDocument()
  })

  it('calls onReset when Try again is clicked', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()
    render(<Results results={mockResults} onReset={onReset} />)
    await user.click(screen.getByRole('button', { name: /try again/i }))
    expect(onReset).toHaveBeenCalledOnce()
  })
})
