import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import styled from 'styled-components'
import { AlertBox, AppButton, Card, PageContainer } from '@/components/ui/primitives'

type Props = {
  children: ReactNode
}

type State = {
  hasError: boolean
  error?: Error
}

const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
`

const Panel = styled(Card)`
  width: min(100%, 620px);
  padding: 28px;
`

const Title = styled.h1`
  margin: 0 0 18px;
  font-size: 1.9rem;
  font-weight: 900;
`

const Text = styled.p`
  margin: 18px 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const ReloadButton = styled(AppButton)`
  margin-top: 24px;
`

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    void error
    void errorInfo
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <Shell>
        <PageContainer $maxWidth="620px">
          <Panel>
            <Title>Algo deu errado</Title>
            <AlertBox $tone="error">Ocorreu um erro inesperado.</AlertBox>
            <Text>Se o problema persistir, tente recarregar a página.</Text>
            <ReloadButton type="button" onClick={() => window.location.reload()}>
              Recarregar
            </ReloadButton>
          </Panel>
        </PageContainer>
      </Shell>
    )
  }
}
