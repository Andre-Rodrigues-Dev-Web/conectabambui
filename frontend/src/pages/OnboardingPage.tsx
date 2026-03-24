import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '@/features/auth/authContext'
import { AppButton, Card, Field, PageContainer, TextInput } from '@/components/ui/primitives'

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

const Content = styled.div`
  display: grid;
  gap: 18px;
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

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { completeOnboarding } = useAuth()
  const [interests, setInterests] = useState('')
  const [bairro, setBairro] = useState('')

  return (
    <Shell>
      <PageContainer $maxWidth="620px">
        <Panel>
          <Content>
            <div>
              <Title>Personalize seu painel</Title>
              <Subtitle>
                Isso ajuda a priorizar conteúdo local e recomendações.
              </Subtitle>
            </div>

            <Field>
              <span>Bairro</span>
              <TextInput value={bairro} onChange={(e) => setBairro(e.target.value)} autoComplete="address-level3" />
            </Field>

            <Field>
              <span>Interesses (separe por vírgula)</span>
              <TextInput value={interests} onChange={(e) => setInterests(e.target.value)} />
            </Field>

            <AppButton
              type="button"
              $fullWidth
              onClick={async () => {
                await completeOnboarding({ bairro, interests })
                navigate('/feed', { replace: true })
              }}
            >
              Continuar
            </AppButton>
          </Content>
        </Panel>
      </PageContainer>
    </Shell>
  )
}
