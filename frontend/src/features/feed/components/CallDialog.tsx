import { FiCamera, FiMic, FiMicOff, FiPhoneCall, FiVideoOff } from 'react-icons/fi'
import type { RefObject } from 'react'
import styled from 'styled-components'
import { alpha } from '@/styles/color'
import { callDurationLabel } from '@/features/feed/feedSocial'
import { AlertBox, AppButton, AvatarCircle, Chip, Card } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'

type CallDialogProps = {
  open: boolean
  mode: 'voice' | 'video' | null
  callSeconds: number
  callError: string | null
  isMicMuted: boolean
  isCameraEnabled: boolean
  videoRef: RefObject<HTMLVideoElement | null>
  onClose: () => void
  onToggleMute: () => void
  onToggleCamera: () => void
}

const Shell = styled.div`
  display: grid;
  gap: 20px;
`

const VideoFrame = styled(Card)`
  min-height: 220px;
  overflow: hidden;
  background: #020617;
  display: grid;
  place-items: center;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    min-height: 320px;
  }

  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const VoicePanel = styled(Card)`
  padding: 32px;
  text-align: center;
  color: #f8fafc;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
`

const VoiceTitle = styled.h3`
  margin: 0;
  font-size: 1.6rem;
  font-weight: 900;
`

const VoiceText = styled.p`
  margin: 10px 0 0;
  color: ${alpha('#FFFFFF', 0.78)};
`

const CenteredVoiceAvatar = styled(AvatarCircle)`
  margin: 0 auto 16px;
`

const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`

const Actions = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
`

export function CallDialog({
  open,
  mode,
  callSeconds,
  callError,
  isMicMuted,
  isCameraEnabled,
  videoRef,
  onClose,
  onToggleMute,
  onToggleCamera,
}: CallDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={mode === 'video' ? 'Chamada de vídeo' : 'Ligação por voz'}>
      <Shell>
        {mode === 'video' ? (
          <VideoFrame>
            <video ref={videoRef} autoPlay muted playsInline />
          </VideoFrame>
        ) : (
          <VoicePanel>
            <CenteredVoiceAvatar $size={72} $background={alpha('#FFFFFF', 0.18)}>
              <FiPhoneCall />
            </CenteredVoiceAvatar>
            <VoiceTitle>Ligação VoIP em andamento</VoiceTitle>
            <VoiceText>Áudio local ativo no navegador.</VoiceText>
          </VoicePanel>
        )}

        <ChipRow>
          <Chip $tone="success">Duração {callDurationLabel(callSeconds)}</Chip>
          <Chip>{isMicMuted ? 'Microfone mutado' : 'Microfone ativo'}</Chip>
          {mode === 'video' ? (
            <Chip>{isCameraEnabled ? 'Câmera ativa' : 'Câmera pausada'}</Chip>
          ) : null}
        </ChipRow>

        {callError ? <AlertBox $tone="warning">{callError}</AlertBox> : null}

        <Actions>
          <AppButton type="button" $variant={isMicMuted ? 'outline' : 'solid'} onClick={onToggleMute}>
            {isMicMuted ? <FiMicOff /> : <FiMic />}
            <span>{isMicMuted ? 'Ativar microfone' : 'Mutar'}</span>
          </AppButton>

          {mode === 'video' ? (
            <AppButton type="button" $variant={isCameraEnabled ? 'solid' : 'outline'} onClick={onToggleCamera}>
              {isCameraEnabled ? <FiCamera /> : <FiVideoOff />}
              <span>{isCameraEnabled ? 'Desligar câmera' : 'Ligar câmera'}</span>
            </AppButton>
          ) : null}

          <AppButton type="button" $tone="danger" onClick={onClose}>
            Encerrar
          </AppButton>
        </Actions>
      </Shell>
    </Modal>
  )
}
