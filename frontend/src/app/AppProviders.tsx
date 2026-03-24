import type { PropsWithChildren } from 'react'
import { ThemeProvider as StyledComponentsThemeProvider } from 'styled-components'
import { GlobalStyle } from '@/styles/GlobalStyle'
import { theme } from '@/theme/theme'
import { AuthProvider } from '@/features/auth/authContext'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <StyledComponentsThemeProvider theme={theme}>
      <GlobalStyle />
      <AuthProvider>{children}</AuthProvider>
    </StyledComponentsThemeProvider>
  )
}
