import { Link as RouterLink } from 'react-router-dom'
import styled from 'styled-components'
import { AppButton, Card, PageContainer } from '@/components/ui/primitives'

const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
`

const Panel = styled(Card)`
  padding: 28px;
`

const Title = styled.h1`
  margin: 0 0 12px;
  font-size: clamp(1.9rem, 3vw, 2.2rem);
  font-weight: 900;
`

const Text = styled.p`
  margin: 0 0 24px;
  color: ${({ theme }) => theme.colors.textMuted};
`

const HomeLink = styled(RouterLink)`
  text-decoration: none;
`

export default function NotFoundPage() {
  return (
    <Shell>
      <PageContainer $maxWidth="620px">
        <Panel>
          <Title>Página não encontrada</Title>
          <Text>O endereço acessado não existe ou foi movido.</Text>
          <HomeLink to="/">
            <AppButton as="span">Voltar para início</AppButton>
          </HomeLink>
        </Panel>
      </PageContainer>
    </Shell>
  )
}
