import styled from 'styled-components'
import { Card } from '@/components/ui/primitives'

const Shell = styled.div`
  display: grid;
  gap: 20px;
`

const Title = styled.h1`
  margin: 0;
  font-size: 1.9rem;
  font-weight: 900;
`

const Grid = styled.div`
  display: grid;
  gap: 16px;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`

const MetricCard = styled(Card)`
  padding: 20px;
`

const MetricTitle = styled.h2`
  margin: 0 0 6px;
  font-size: 1.05rem;
  font-weight: 800;
`

const MetricText = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

export default function AdminDashboardPage() {
  return (
    <Shell>
      <Title>Administração</Title>
      <Grid>
        <MetricCard>
          <MetricTitle>Usuários</MetricTitle>
          <MetricText>Visão geral e crescimento.</MetricText>
        </MetricCard>
        <MetricCard>
          <MetricTitle>Moderação</MetricTitle>
          <MetricText>Denúncias, conteúdos e ações.</MetricText>
        </MetricCard>
        <MetricCard>
          <MetricTitle>Anúncios</MetricTitle>
          <MetricText>Impulsionamentos e vitrines.</MetricText>
        </MetricCard>
      </Grid>
    </Shell>
  )
}
