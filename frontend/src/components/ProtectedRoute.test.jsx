import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import ProtectedRoute from './ProtectedRoute'

function renderWithAuth(user, loading = false) {
  return render(
    <MemoryRouter initialEntries={['/app']}>
      <AuthContext.Provider value={{ user, loading, logout: () => {} }}>
        <Routes>
          <Route path="/login" element={<div>login page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<div>protected content</div>} />
          </Route>
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('renders protected content when user is logged in', () => {
    renderWithAuth({ id: '1', name: 'Alice' })
    expect(screen.getByText('protected content')).toBeInTheDocument()
  })

  it('redirects to /login when user is null and not loading', () => {
    renderWithAuth(null)
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('shows loading indicator while auth is resolving', () => {
    renderWithAuth(null, true)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })
})
