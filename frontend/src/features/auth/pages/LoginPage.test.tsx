import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider as StyledComponentsThemeProvider } from 'styled-components'
import { theme } from '@/theme/theme'
import LoginPage from '@/features/auth/pages/LoginPage'
import { AuthProvider } from '@/features/auth/authContext'

describe('LoginPage', () => {
  it('renderiza campos e botão', () => {
    render(
      <MemoryRouter>
        <StyledComponentsThemeProvider theme={theme}>
          <AuthProvider>
            <LoginPage />
          </AuthProvider>
        </StyledComponentsThemeProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /entrar/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email ou usuário/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /entrar/i })).toBeInTheDocument()
  })
})
