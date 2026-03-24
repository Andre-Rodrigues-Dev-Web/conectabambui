import { Link as RouterLink } from 'react-router-dom'
import styled from 'styled-components'
import { AppButton, Card, PageContainer } from '@/components/ui/primitives'

const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
`

const Hero = styled(Card)`
  padding: 28px;
  background:
    radial-gradient(circle at top left, rgba(125, 211, 252, 0.24), transparent 34%),
    linear-gradient(135deg, #083344 0%, #0b6e4f 45%, #1e3a8a 100%);
  color: #f8fafc;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 40px;
  }
`

const Content = styled.div`
  display: grid;
  gap: 20px;
`

const Title = styled.h1`
  margin: 0;
  font-size: clamp(2.3rem, 4vw, 3.6rem);
  font-weight: 900;
  letter-spacing: -0.04em;
`

const Subtitle = styled.p`
  margin: 0;
  max-width: 720px;
  color: rgba(248, 250, 252, 0.84);
  font-size: clamp(1rem, 2vw, 1.25rem);
`

const Actions = styled.div`
  display: grid;
  gap: 12px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: flex;
    flex-wrap: wrap;
  }
`

const ActionLink = styled(RouterLink)`
  display: block;
  width: 100%;
  text-decoration: none;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: auto;
  }
`

export default function PublicHomePage() {
  return (
    <Shell>
      <PageContainer $maxWidth="960px">
        <Hero>
          <Content>
            <Title>ConectaBambuí</Title>
            <Subtitle>
              Rede social local para conectar moradores, negócios, eventos e notícias de Bambuí e
              região.
            </Subtitle>
            <Actions>
              <ActionLink to="/cadastro">
                <AppButton as="span" $fullWidth>
                  Criar conta
                </AppButton>
              </ActionLink>
              <ActionLink to="/login">
                <AppButton as="span" $variant="outline" $fullWidth>
                  Entrar
                </AppButton>
              </ActionLink>
            </Actions>
          </Content>
        </Hero>
      </PageContainer>
    </Shell>
  )
}
