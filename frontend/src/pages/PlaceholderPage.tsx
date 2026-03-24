import styled from 'styled-components'
import { Card } from '@/components/ui/primitives'

const Panel = styled(Card)`
  padding: 28px;
`

const Title = styled.h1`
  margin: 0 0 10px;
  font-size: 1.7rem;
  font-weight: 800;
`

const Text = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

export default function PlaceholderPage({ title }: { title: string }) {
  return (
    <Panel>
      <Title>{title}</Title>
      <Text>
        Esta área já está preparada no frontend e será conectada aos endpoints da API na próxima
        etapa.
      </Text>
    </Panel>
  )
}
