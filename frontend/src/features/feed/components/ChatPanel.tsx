import { FiCamera, FiFile, FiMic, FiMicOff, FiPaperclip, FiPhoneCall, FiSend, FiSmile, FiVideo, FiX } from 'react-icons/fi'
import type { ChangeEvent, KeyboardEvent, RefObject } from 'react'
import styled from 'styled-components'
import { alpha } from '@/styles/color'
import type { OnlineContact } from '@/features/feed/feedSocial'
import { AppButton, AvatarCircle, Divider, IconButton } from '@/components/ui/primitives'

type ChatPanelProps = {
  activeContact: OnlineContact | null
  chatText: string
  emojiBar: string[]
  isRecording: boolean
  messagesEndRef: RefObject<HTMLDivElement | null>
  chatInputRef: RefObject<HTMLInputElement | null>
  onClose: () => void
  onChatTextChange: (value: string) => void
  onEmojiClick: (emoji: string) => void
  onAttachClick: () => void
  onAttachChange: (event: ChangeEvent<HTMLInputElement>) => void
  onToggleRecording: () => void
  onStartCall: (mode: 'voice' | 'video') => void
  onSendText: () => void
  onChatKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void
}

const Shell = styled.section`
  position: fixed;
  right: 12px;
  bottom: 12px;
  width: calc(100vw - 24px);
  max-width: 100%;
  max-height: calc(100vh - 24px);
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  z-index: 1350;
  box-shadow: ${({ theme }) => theme.shadows.floating};
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  flex-direction: column;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    right: 16px;
    bottom: 16px;
    width: 390px;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.xl}) {
    right: 356px;
    bottom: 24px;
    width: 360px;
  }
`

const Header = styled.div<{ $accent: string }>`
  padding: 16px;
  color: #f8fafc;
  background: ${({ $accent }) => `linear-gradient(135deg, ${$accent} 0%, #0F172A 100%)`};
`

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const HeaderMeta = styled.div`
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 3px;
`

const HeaderName = styled.div`
  font-weight: 900;
`

const HeaderInfo = styled.div`
  color: rgba(248, 250, 252, 0.78);
  font-size: 0.92rem;
`

const RecordingBar = styled.div`
  height: 4px;
  background:
    linear-gradient(90deg, ${({ theme }) => theme.colors.success} 0%, ${({ theme }) => alpha(theme.colors.success, 0.28)} 100%);
`

const Messages = styled.div`
  padding: 16px;
  flex: 1;
  min-height: 220px;
  overflow: auto;
  background:
    radial-gradient(circle at top right, rgba(11, 110, 79, 0.08), transparent 28%),
    radial-gradient(circle at bottom left, rgba(30, 58, 138, 0.08), transparent 32%),
    #f8fafc;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    min-height: 320px;
  }
`

const MessageList = styled.div`
  display: grid;
  gap: 10px;
`

const MessageWrap = styled.div<{ $self: boolean }>`
  display: flex;
  justify-content: ${({ $self }) => ($self ? 'flex-end' : 'flex-start')};
`

const Bubble = styled.div<{ $self: boolean }>`
  max-width: 82%;
  padding: 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $self }) => ($self ? theme.colors.primarySoft : alpha('#FFFFFF', 0.96))};
  border: 1px solid
    ${({ theme, $self }) => ($self ? alpha(theme.colors.primary, 0.18) : theme.colors.border)};
`

const MessageText = styled.p`
  margin: 0;
`

const FileRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`

const FileMeta = styled.div`
  min-width: 0;
  display: grid;
  gap: 3px;
`

const FileName = styled.div`
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const DownloadLink = styled.a`
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.92rem;
  text-decoration: none;
`

const Timestamp = styled.div<{ $self: boolean }>`
  margin-top: 8px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.78rem;
  text-align: ${({ $self }) => ($self ? 'right' : 'left')};
`

const EmojiRow = styled.div`
  display: flex;
  gap: 8px;
  overflow: auto;
  padding: 12px 16px 0;
  background: ${({ theme }) => theme.colors.surface};
`

const Composer = styled.div`
  padding: 16px;
  background: ${({ theme }) => theme.colors.surface};
  display: grid;
  gap: 12px;
`

const ToolRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`

const InputRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 10px;
`

const MessageInput = styled.textarea`
  width: 100%;
  min-height: 88px;
  resize: none;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  padding: 14px 16px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.focus};
  }
`

const MessageMedia = styled.div`
  display: grid;
  gap: 8px;

  img,
  video {
    width: 100%;
    border-radius: ${({ theme }) => theme.radii.sm};
    max-height: 220px;
    object-fit: cover;
  }
`

const MutedText = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.82rem;
`

const AudioPlayer = styled.audio`
  width: 100%;
`

const EmojiButton = styled.button`
  min-height: 32px;
  padding: 0 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  cursor: pointer;
`

const InputWrap = styled.div`
  flex: 1;
`

const SendButton = styled(AppButton)`
  min-width: 56px;
  height: 56px;
  padding: 0;
`

export function ChatPanel({
  activeContact,
  chatText,
  emojiBar,
  isRecording,
  messagesEndRef,
  chatInputRef,
  onClose,
  onChatTextChange,
  onEmojiClick,
  onAttachClick,
  onAttachChange,
  onToggleRecording,
  onStartCall,
  onSendText,
  onChatKeyDown,
}: ChatPanelProps) {
  if (!activeContact) return null

  return (
    <Shell>
      <Header $accent={activeContact.avatarColor}>
        <HeaderRow>
          <AvatarCircle $background={alpha('#FFFFFF', 0.18)}>
            {activeContact.name.slice(0, 1).toUpperCase()}
          </AvatarCircle>
          <HeaderMeta>
            <HeaderName>{activeContact.name}</HeaderName>
            <HeaderInfo>
              {activeContact.role} • {activeContact.mood}
            </HeaderInfo>
          </HeaderMeta>
          <IconButton type="button" aria-label="Ligação de voz" onClick={() => onStartCall('voice')} $tone="neutral">
            <FiPhoneCall />
          </IconButton>
          <IconButton type="button" aria-label="Chamada de vídeo" onClick={() => onStartCall('video')} $tone="neutral">
            <FiVideo />
          </IconButton>
          <IconButton type="button" aria-label="Fechar chat" onClick={onClose} $tone="neutral">
            <FiX />
          </IconButton>
        </HeaderRow>
      </Header>

      {isRecording ? <RecordingBar /> : null}

      <Messages>
        <MessageList>
          {activeContact.messages.map((message) => (
            <MessageWrap key={message.id} $self={message.author === 'self'}>
              <Bubble $self={message.author === 'self'}>
                {message.kind === 'text' ? <MessageText>{message.text}</MessageText> : null}

                {message.kind === 'image' && message.url ? (
                  <MessageMedia>
                    <img src={message.url} alt={message.fileName ?? ''} />
                    {message.fileName ? <MutedText>{message.fileName}</MutedText> : null}
                  </MessageMedia>
                ) : null}

                {message.kind === 'video' && message.url ? (
                  <MessageMedia>
                    <video src={message.url} controls />
                    {message.fileName ? <MutedText>{message.fileName}</MutedText> : null}
                  </MessageMedia>
                ) : null}

                {message.kind === 'audio' && message.url ? (
                  <MessageMedia>
                    <AudioPlayer controls src={message.url} />
                    <MutedText>{message.fileName ?? 'Áudio gravado'}</MutedText>
                  </MessageMedia>
                ) : null}

                {message.kind === 'file' && message.url ? (
                  <FileRow>
                    <AvatarCircle $size={36} $background={alpha('#0F172A', 0.08)}>
                      <FiFile color="#0F172A" />
                    </AvatarCircle>
                    <FileMeta>
                      <FileName>{message.fileName ?? 'Arquivo'}</FileName>
                      <DownloadLink href={message.url} download={message.fileName}>
                        Baixar
                      </DownloadLink>
                    </FileMeta>
                  </FileRow>
                ) : null}

                <Timestamp $self={message.author === 'self'}>{message.sentAt}</Timestamp>
              </Bubble>
            </MessageWrap>
          ))}
          <div ref={messagesEndRef} />
        </MessageList>
      </Messages>

      <Divider />

      <EmojiRow>
        {emojiBar.map((emoji) => (
          <EmojiButton key={emoji} type="button" onClick={() => onEmojiClick(emoji)}>
            {emoji}
          </EmojiButton>
        ))}
      </EmojiRow>

      <Composer>
        <ToolRow>
          <IconButton type="button" aria-label="Inserir emoji" onClick={() => onEmojiClick(emojiBar[0])}>
            <FiSmile />
          </IconButton>
          <IconButton type="button" aria-label="Anexar arquivo" onClick={onAttachClick}>
            <FiPaperclip />
          </IconButton>
          <IconButton
            type="button"
            aria-label={isRecording ? 'Parar gravação' : 'Gravar áudio'}
            onClick={onToggleRecording}
            $tone={isRecording ? 'danger' : 'primary'}
            $active={isRecording}
          >
            {isRecording ? <FiMicOff /> : <FiMic />}
          </IconButton>
          <IconButton type="button" aria-label="Abrir ligação de voz" onClick={() => onStartCall('voice')}>
            <FiPhoneCall />
          </IconButton>
          <IconButton type="button" aria-label="Abrir chamada de vídeo" onClick={() => onStartCall('video')}>
            <FiCamera />
          </IconButton>
        </ToolRow>

        <InputRow>
          <InputWrap>
            <input
              ref={chatInputRef}
              hidden
              type="file"
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.zip,.rar,.txt"
              multiple
              onChange={onAttachChange}
            />
            <MessageInput
              value={chatText}
              onChange={(event) => onChatTextChange(event.target.value)}
              onKeyDown={onChatKeyDown}
              placeholder={`Mensagem para ${activeContact.name}`}
            />
          </InputWrap>
          <SendButton type="button" onClick={onSendText} disabled={!chatText.trim()}>
            <FiSend />
          </SendButton>
        </InputRow>
      </Composer>
    </Shell>
  )
}
