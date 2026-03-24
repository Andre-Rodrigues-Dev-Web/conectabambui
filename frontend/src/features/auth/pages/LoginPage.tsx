import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '@/features/auth/authContext'
import { AlertBox, AppButton, Card, Field, PageContainer, TextInput } from '@/components/ui/primitives'

const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
`

const Panel = styled(Card)`
  padding: 28px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 36px;
  }
`

const Form = styled.form`
  display: grid;
  gap: 18px;
`

const Header = styled.div`
  display: grid;
  gap: 8px;
`

const Title = styled.h1`
  margin: 0;
  font-size: clamp(1.9rem, 3vw, 2.2rem);
  font-weight: 900;
`

const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const Footer = styled.div`
  display: grid;
  gap: 10px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: center;
  }
`

const ActionLink = styled(RouterLink)`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
  text-decoration: none;
`

const HelperButton = styled.button`
  justify-self: start;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    justify-self: end;
  }
`

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const params = useMemo(() => new URLSearchParams(location.search), [location.search])

  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const user = await login({ login: loginValue.trim(), password })
      const next = params.get('next')
      if (!user.onboardingCompleted) {
        navigate('/onboarding', { replace: true })
        return
      }
      navigate(next ? decodeURIComponent(next) : '/feed', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao entrar')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Shell>
      <PageContainer $maxWidth="620px">
        <Panel>
          <Form onSubmit={onSubmit}>
            <Header>
              <Title>Entrar</Title>
              <Subtitle>Acesse sua conta do ConectaBambuí.</Subtitle>
            </Header>

            {error && <AlertBox $tone="error">{error}</AlertBox>}

            <Field>
              <span>Email ou usuário</span>
              <TextInput
                aria-label="Email ou usuário"
                value={loginValue}
                onChange={(e) => setLoginValue(e.target.value)}
                autoComplete="username"
                required
                inputMode="email"
              />
            </Field>

            <Field>
              <span>Senha</span>
              <TextInput
                aria-label="Senha"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </Field>

            <AppButton type="submit" $fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </AppButton>

            <Footer>
              <ActionLink to="/cadastro">Criar conta</ActionLink>
              <HelperButton
                type="button"
                onClick={() => setError('Recuperação de senha será habilitada na próxima etapa.')}
              >
                Esqueci minha senha
              </HelperButton>
            </Footer>
          </Form>
        </Panel>
      </PageContainer>
    </Shell>
  )
}
