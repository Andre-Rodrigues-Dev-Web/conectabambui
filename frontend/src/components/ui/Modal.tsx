import { useEffect } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import styled from 'styled-components'
import { Card, IconButton } from '@/components/ui/primitives'
import { FiX } from 'react-icons/fi'

type ModalProps = {
  open: boolean
  title?: ReactNode
  width?: string
  onClose: () => void
  children: ReactNode
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1400;
  display: grid;
  place-items: center;
  padding: 16px;
  background: ${({ theme }) => theme.colors.overlay};
`

const Panel = styled(Card)<{ $width: string }>`
  width: min(100%, ${({ $width }) => $width});
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: 100%;
    max-height: 100vh;
    min-height: 100vh;
    border-radius: 0;
  }
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

const Title = styled.div`
  font-size: 1.2rem;
  font-weight: 800;
`

const Body = styled.div`
  padding: 20px;
  overflow: auto;
`

export function Modal({ open, title, width = '640px', onClose, children }: ModalProps) {
  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const stopPropagation = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation()
  }

  return (
    <Overlay onClick={onClose}>
      <Panel $width={width} onClick={stopPropagation}>
        <Header>
          <Title>{title}</Title>
          <IconButton type="button" aria-label="Fechar" onClick={onClose} $tone="neutral">
            <FiX />
          </IconButton>
        </Header>
        <Body>{children}</Body>
      </Panel>
    </Overlay>
  )
}
