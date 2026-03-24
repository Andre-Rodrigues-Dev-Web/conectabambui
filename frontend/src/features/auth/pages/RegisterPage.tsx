import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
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

const Terms = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.95rem;
`

const ActionLink = styled(RouterLink)`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
  text-decoration: none;
`

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      })
      if (!user.onboardingCompleted) {
        navigate('/onboarding', { replace: true })
        return
      }
      navigate('/feed', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao criar conta')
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
              <Title>Criar conta</Title>
              <Subtitle>Entre para a rede local de Bambuí e região.</Subtitle>
            </Header>

            {error && <AlertBox $tone="error">{error}</AlertBox>}

            <Field>
              <span>Nome</span>
              <TextInput aria-label="Nome" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
            </Field>

            <Field>
              <span>Email</span>
              <TextInput aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required inputMode="email" />
            </Field>

            <Field>
              <span>Telefone</span>
              <TextInput aria-label="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" required inputMode="tel" />
            </Field>

            <Field>
              <span>Senha</span>
              <TextInput aria-label="Senha" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
            </Field>

            <AppButton type="submit" $fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Criando conta...' : 'Criar conta'}
            </AppButton>

            <Terms>
              Ao criar uma conta, você concorda com políticas de privacidade e regras da
              comunidade.
            </Terms>

            <ActionLink to="/login">Já tenho conta</ActionLink>
          </Form>
        </Panel>
      </PageContainer>
    </Shell>
  )
}
