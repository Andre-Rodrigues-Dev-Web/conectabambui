import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { FiFilm, FiImage, FiPlayCircle, FiX, FiZap } from 'react-icons/fi'
import styled from 'styled-components'
import { useAuth } from '@/features/auth/authContext'
import { CallDialog } from '@/features/feed/components/CallDialog'
import { ChatPanel } from '@/features/feed/components/ChatPanel'
import { FeedPostCard } from '@/features/feed/components/FeedPostCard'
import { OnlineContactsSidebar } from '@/features/feed/components/OnlineContactsSidebar'
import { StoryRail } from '@/features/feed/components/StoryRail'
import { feedApi } from '@/features/feed/feedApi'
import type { FeedPost } from '@/features/feed/feedApi'
import { clockLabel, createChatMessageFromFile, createId, createMediaPreview, emojiBar, initialContacts, initialStories, storyAccents } from '@/features/feed/feedSocial'
import type { ActiveCall, ComposerMedia, OnlineContact, StoryItem } from '@/features/feed/feedSocial'
import { alpha } from '@/styles/color'
import { AlertBox, AppButton, Card, IconButton, SkeletonBlock, TextArea } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'

const Page = styled.div`
  display: grid;
  gap: 24px;
`

const Hero = styled(Card)`
  position: relative;
  overflow: hidden;
  padding: 20px;
  color: #f8fafc;
  background:
    radial-gradient(circle at top left, rgba(125, 211, 252, 0.38), transparent 34%),
    linear-gradient(135deg, #083344 0%, #0b6e4f 45%, #1e3a8a 100%);
  box-shadow: ${({ theme }) => theme.shadows.hero};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 24px;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 36px;
  }
`

const HeroContent = styled.div`
  display: grid;
  gap: 16px;
`

const Eyebrow = styled.div`
  letter-spacing: 0.22em;
  color: rgba(248, 250, 252, 0.72);
  font-size: 0.82rem;
  font-weight: 700;
`

const HeroTitle = styled.h1`
  margin: 0;
  max-width: 720px;
  font-size: clamp(1.9rem, 4vw, 2.4rem);
  font-weight: 900;
`

const HeroText = styled.p`
  margin: 0;
  max-width: 760px;
  color: rgba(248, 250, 252, 0.84);
`

const HeroActions = styled.div`
  display: grid;
  gap: 10px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: flex;
    flex-wrap: wrap;
  }
`

const ContentWrap = styled.div`
  position: relative;

  @media (min-width: ${({ theme }) => theme.breakpoints.xl}) {
    padding-right: 356px;
  }
`

const ContentColumn = styled.div`
  display: grid;
  gap: 24px;
  min-width: 0;
`

const ComposerCard = styled(Card)`
  padding: 24px;
`

const SectionTitle = styled.h2`
  margin: 0;
  font-size: 1.35rem;
  font-weight: 900;
`

const SectionText = styled.p`
  margin: 6px 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const PreviewGrid = styled.div`
  display: grid;
  gap: 10px;
  grid-template-columns: 1fr;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`

const PreviewCard = styled.div`
  position: relative;
  min-height: 190px;
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
  background: ${({ theme }) => alpha(theme.colors.text, 0.04)};

  img,
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const RemovePreviewButton = styled(IconButton)`
  position: absolute;
  top: 8px;
  right: 8px;
`

const ComposerFooter = styled.div`
  display: grid;
  gap: 14px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }
`

const ComposerSpacing = styled.div`
  margin-top: 18px;
`

const ComposerTextArea = styled(TextArea)`
  min-height: 128px;
`

const PreviewSection = styled(PreviewGrid)`
  margin-top: 18px;
`

const ComposerFooterSpaced = styled(ComposerFooter)`
  margin-top: 18px;
`

const ComposerActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`

const LoadingStack = styled.div`
  display: grid;
  gap: 16px;
`

const LoadingCard = styled(Card)`
  padding: 24px;
`

const LoadingGroup = styled.div`
  display: grid;
  gap: 12px;
`

const EmptyCard = styled(Card)`
  padding: 28px;
`

const FeedStack = styled.div`
  display: grid;
  gap: 16px;
`

const LoadMoreRow = styled.div`
  display: flex;
  justify-content: center;
  padding: 4px 0;
`

const HiddenFileInput = styled.input`
  display: none;
`

const ModalStack = styled.div`
  display: grid;
  gap: 20px;
`

const StoryPreview = styled.div`
  position: relative;
  min-height: 260px;
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;

  img,
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const StoryPlaceholder = styled(Card)`
  padding: 28px;
  border: 1px dashed ${({ theme }) => alpha(theme.colors.primary, 0.28)};
  text-align: center;
`

const StoryPreviewText = styled.div`
  display: grid;
  gap: 6px;
`

const StoryMeta = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.92rem;
`

const AccentStoryPlaceholder = styled(StoryPlaceholder)<{ $accent: string }>`
  background: ${({ $accent }) => $accent};
  color: #f8fafc;
`

const AccentStoryTitle = styled(SectionTitle)`
  color: #f8fafc;
`

function FeedLoadingSkeleton() {
  return (
    <LoadingStack>
      {[1, 2].map((key) => (
        <LoadingCard key={key}>
          <LoadingGroup>
            <SkeletonBlock $width="30%" />
            <SkeletonBlock />
            <SkeletonBlock $width="82%" />
            <SkeletonBlock $height={220} />
          </LoadingGroup>
        </LoadingCard>
      ))}
    </LoadingStack>
  )
}

export default function FeedPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<FeedPost[]>([])
  const [localPosts, setLocalPosts] = useState<FeedPost[]>([])
  const [stories, setStories] = useState<StoryItem[]>(initialStories)
  const [contacts, setContacts] = useState<OnlineContact[]>(initialContacts)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [composerMedia, setComposerMedia] = useState<ComposerMedia[]>([])
  const [storyDialogOpen, setStoryDialogOpen] = useState(false)
  const [storyCaption, setStoryCaption] = useState('')
  const [storyMedia, setStoryMedia] = useState<ComposerMedia | null>(null)
  const [selectedStory, setSelectedStory] = useState<StoryItem | null>(null)
  const [activeChatId, setActiveChatId] = useState<string | null>(initialContacts[0]?.id ?? null)
  const [chatText, setChatText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null)
  const [callSeconds, setCallSeconds] = useState(0)
  const [callError, setCallError] = useState<string | null>(null)
  const [isMicMuted, setIsMicMuted] = useState(false)
  const [isCameraEnabled, setIsCameraEnabled] = useState(true)

  const objectUrlsRef = useRef<string[]>([])
  const replyTimeoutsRef = useRef<number[]>([])
  const composerInputRef = useRef<HTMLInputElement | null>(null)
  const storyInputRef = useRef<HTMLInputElement | null>(null)
  const chatInputRef = useRef<HTMLInputElement | null>(null)
  const audioRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioStreamRef = useRef<MediaStream | null>(null)
  const callStreamRef = useRef<MediaStream | null>(null)
  const callVideoRef = useRef<HTMLVideoElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const posts = [...localPosts, ...items]
  const activeContact = contacts.find((contact) => contact.id === activeChatId) ?? null

  const rememberObjectUrl = (blob: Blob) => {
    const url = URL.createObjectURL(blob)
    objectUrlsRef.current.push(url)
    return url
  }

  const appendMessage = (contactId: string, message: OnlineContact['messages'][number]) => {
    setContacts((prev) =>
      prev.map((contact) =>
        contact.id === contactId
          ? { ...contact, status: 'online', messages: [...contact.messages, message] }
          : contact,
      ),
    )
  }

  const scheduleAutoReply = (contactId: string, text: string) => {
    const timeoutId = window.setTimeout(() => {
      appendMessage(contactId, {
        id: createId(),
        author: 'contact',
        kind: 'text',
        text,
        sentAt: clockLabel(),
      })
    }, 900)
    replyTimeoutsRef.current.push(timeoutId)
  }

  useEffect(() => {
    let active = true
    const load = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const res = await feedApi.list()
        if (!res.ok || !res.data) throw new Error(res.error?.message ?? 'Falha ao carregar feed')
        if (!active) return
        setItems(res.data.items)
        setNextCursor(res.data.nextCursor)
      } catch (e) {
        if (!active) return
        setError(e instanceof Error ? e.message : 'Erro inesperado')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void load()
    return () => {
      active = false
      audioStreamRef.current?.getTracks().forEach((track) => track.stop())
      callStreamRef.current?.getTracks().forEach((track) => track.stop())
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
      replyTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [activeChatId, activeContact?.messages.length])

  useEffect(() => {
    if (!activeCall) {
      callStreamRef.current?.getTracks().forEach((track) => track.stop())
      callStreamRef.current = null
      if (callVideoRef.current) callVideoRef.current.srcObject = null
      setCallSeconds(0)
      setCallError(null)
      return
    }

    let cancelled = false
    setCallSeconds(0)
    setCallError(null)
    setIsMicMuted(false)
    setIsCameraEnabled(activeCall.mode === 'video')
    const timer = window.setInterval(() => setCallSeconds((prev) => prev + 1), 1000)

    const startCall = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCallError('Seu navegador não suporta chamadas multimídia nesta página.')
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia(
          activeCall.mode === 'video' ? { video: true, audio: true } : { audio: true },
        )
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        callStreamRef.current = stream
        if (callVideoRef.current && activeCall.mode === 'video') {
          callVideoRef.current.srcObject = stream
        }
      } catch {
        setCallError(
          activeCall.mode === 'video'
            ? 'Libere câmera e microfone para iniciar a chamada de vídeo.'
            : 'Libere o microfone para iniciar a ligação por voz.',
        )
      }
    }

    void startCall()

    return () => {
      cancelled = true
      window.clearInterval(timer)
      callStreamRef.current?.getTracks().forEach((track) => track.stop())
      callStreamRef.current = null
      if (callVideoRef.current) callVideoRef.current.srcObject = null
    }
  }, [activeCall])

  useEffect(() => {
    const stream = callStreamRef.current
    if (!stream) return
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !isMicMuted
    })
    stream.getVideoTracks().forEach((track) => {
      track.enabled = isCameraEnabled
    })
  }, [isCameraEnabled, isMicMuted])

  const loadMore = async () => {
    if (!nextCursor || isLoadingMore) return
    setIsLoadingMore(true)
    try {
      const res = await feedApi.list(nextCursor)
      if (!res.ok || !res.data) throw new Error(res.error?.message ?? 'Falha ao carregar mais')
      const data = res.data as NonNullable<typeof res.data>
      setItems((prev) => [...prev, ...data.items])
      setNextCursor(data.nextCursor)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar mais')
    } finally {
      setIsLoadingMore(false)
    }
  }

  const handleMediaSelection = (event: ChangeEvent<HTMLInputElement>, target: 'feed' | 'story') => {
    const files = Array.from(event.target.files ?? [])
    if (files.length === 0) return
    const previews = files
      .map((file) => createMediaPreview(file, rememberObjectUrl(file)))
      .filter((item): item is ComposerMedia => item !== null)
    if (previews.length === 0) setError('Selecione apenas imagens ou vídeos.')
    if (target === 'feed') setComposerMedia((prev) => [...prev, ...previews])
    if (target === 'story') setStoryMedia(previews[0] ?? null)
    event.target.value = ''
  }

  const submitPost = async () => {
    const trimmed = content.trim()
    if (!trimmed && composerMedia.length === 0) return
    setIsPosting(true)
    setError(null)
    try {
      if (composerMedia.length > 0 && user) {
        setLocalPosts((prev) => [
          {
            id: createId(),
            content: trimmed,
            createdAt: new Date().toISOString(),
            media: composerMedia.map(({ id, type, url }) => ({ id, type, url })),
            author: { id: user.id, name: user.name, handle: user.handle },
            stats: { reactions: 0, comments: 0 },
          },
          ...prev,
        ])
        setComposerMedia([])
        setContent('')
        return
      }
      const res = await feedApi.createPost({ content: trimmed })
      if (!res.ok || !res.data) throw new Error(res.error?.message ?? 'Falha ao publicar')
      const data = res.data as NonNullable<typeof res.data>
      setItems((prev) => [data.post, ...prev])
      setContent('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao publicar')
    } finally {
      setIsPosting(false)
    }
  }

  const publishStory = () => {
    const trimmed = storyCaption.trim()
    if ((!trimmed && !storyMedia) || !user) return
    setStories((prev) => [
      {
        id: createId(),
        author: user.name,
        handle: user.handle,
        accent: storyAccents[prev.length % storyAccents.length],
        summary: trimmed || 'Novo story publicado agora.',
        createdAtLabel: 'agora',
        media: storyMedia
          ? { id: storyMedia.id, type: storyMedia.type, url: storyMedia.url }
          : undefined,
        isOwn: true,
      },
      ...prev,
    ])
    setStoryCaption('')
    setStoryMedia(null)
    setStoryDialogOpen(false)
  }

  const sendChatText = () => {
    const trimmed = chatText.trim()
    if (!activeContact || !trimmed) return
    appendMessage(activeContact.id, {
      id: createId(),
      author: 'self',
      kind: 'text',
      text: trimmed,
      sentAt: clockLabel(),
    })
    setChatText('')
    scheduleAutoReply(activeContact.id, 'Boa. Vi sua mensagem e já sigo daqui.')
  }

  const handleChatKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendChatText()
    }
  }

  const handleChatAttachment = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (!activeContact || files.length === 0) return
    files.forEach((file) =>
      appendMessage(activeContact.id, createChatMessageFromFile(file, rememberObjectUrl(file))),
    )
    scheduleAutoReply(activeContact.id, 'Recebi os anexos aqui. Vou abrir e já te retorno.')
    event.target.value = ''
  }

  const toggleRecording = async () => {
    if (!activeContact) return
    if (isRecording && audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
      audioRecorderRef.current.stop()
      setIsRecording(false)
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Seu navegador não suporta gravação de áudio.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      audioStreamRef.current = stream
      audioRecorderRef.current = recorder
      audioChunksRef.current = []
      recorder.ondataavailable = (data) => {
        if (data.data.size > 0) audioChunksRef.current.push(data.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        })
        if (blob.size > 0) {
          appendMessage(activeContact.id, {
            id: createId(),
            author: 'self',
            kind: 'audio',
            url: rememberObjectUrl(blob),
            fileName: `audio-${Date.now()}.webm`,
            sentAt: clockLabel(),
          })
        }
        stream.getTracks().forEach((track) => track.stop())
        audioStreamRef.current = null
        audioRecorderRef.current = null
        audioChunksRef.current = []
        scheduleAutoReply(activeContact.id, 'Ouvi o áudio. Te respondo agora.')
      }
      recorder.start()
      setIsRecording(true)
    } catch {
      setError('Não foi possível acessar o microfone.')
    }
  }

  return (
    <Page>
      <Hero>
        <HeroContent>
          <Eyebrow>FEED VIVO DA COMUNIDADE</Eyebrow>
          <HeroTitle>Stories, postagens com mídia e conversas em tempo real no mesmo painel.</HeroTitle>
          <HeroText>
            Publique atualizações rápidas em stories, poste fotos e vídeos no feed e mantenha uma
            conversa lateral com quem está online agora.
          </HeroText>
          <HeroActions>
            <AppButton type="button" onClick={() => setStoryDialogOpen(true)}>
              Abrir stories
            </AppButton>
            <AppButton
              type="button"
              $variant="outline"
              onClick={() => composerInputRef.current?.click()}
            >
              <FiZap />
              <span>Subir mídia</span>
            </AppButton>
          </HeroActions>
        </HeroContent>
      </Hero>

      {error ? <AlertBox $tone="error">{error}</AlertBox> : null}

      <ContentWrap>
        <ContentColumn>
          <StoryRail
            stories={stories}
            onCreateStory={() => setStoryDialogOpen(true)}
            onOpenStory={setSelectedStory}
          />

          <ComposerCard>
            <div>
              <SectionTitle>Criar publicação</SectionTitle>
              <SectionText>Poste texto puro ou monte uma publicação com fotos e vídeos.</SectionText>
            </div>

            <ComposerSpacing>
              <ComposerTextArea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="O que está acontecendo em Bambuí e região agora?"
              />
            </ComposerSpacing>

            {composerMedia.length > 0 ? (
              <PreviewSection>
                {composerMedia.map((media) => (
                  <PreviewCard key={media.id}>
                    {media.type === 'image' ? (
                      <img src={media.url} alt={media.name} />
                    ) : (
                      <video src={media.url} controls />
                    )}
                    <RemovePreviewButton
                      type="button"
                      aria-label="Remover mídia"
                      onClick={() =>
                        setComposerMedia((prev) =>
                          prev.filter((current) => current.id !== media.id),
                        )
                      }
                      $tone="neutral"
                    >
                      <FiX />
                    </RemovePreviewButton>
                  </PreviewCard>
                ))}
              </PreviewSection>
            ) : null}

            <ComposerFooterSpaced>
              <ComposerActions>
                <AppButton
                  type="button"
                  $variant="outline"
                  onClick={() => composerInputRef.current?.click()}
                >
                  <FiImage />
                  <span>Fotos e vídeos</span>
                </AppButton>
                <AppButton type="button" $variant="outline" onClick={() => setStoryDialogOpen(true)}>
                  <FiFilm />
                  <span>Novo story</span>
                </AppButton>
              </ComposerActions>
              <AppButton
                type="button"
                onClick={submitPost}
                disabled={isPosting || (!content.trim() && composerMedia.length === 0)}
              >
                {isPosting ? 'Publicando...' : 'Publicar no feed'}
              </AppButton>
            </ComposerFooterSpaced>

            <HiddenFileInput
              ref={composerInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={(event) => handleMediaSelection(event, 'feed')}
            />
          </ComposerCard>

          {isLoading ? (
            <FeedLoadingSkeleton />
          ) : posts.length === 0 ? (
            <EmptyCard>
              <SectionTitle>Nada por aqui ainda</SectionTitle>
              <SectionText>
                Poste o primeiro conteúdo, abra um story e puxe a conversa com quem está online.
              </SectionText>
            </EmptyCard>
          ) : (
            <FeedStack>
              {posts.map((post) => (
                <FeedPostCard key={post.id} post={post} />
              ))}
              <LoadMoreRow>
                <AppButton
                  type="button"
                  $variant="outline"
                  onClick={loadMore}
                  disabled={!nextCursor || isLoadingMore}
                >
                  {nextCursor ? (isLoadingMore ? 'Carregando...' : 'Carregar mais') : 'Fim'}
                </AppButton>
              </LoadMoreRow>
            </FeedStack>
          )}
        </ContentColumn>

        <OnlineContactsSidebar
          contacts={contacts}
          activeChatId={activeChatId}
          onOpenChat={setActiveChatId}
        />
      </ContentWrap>

      <ChatPanel
        activeContact={activeContact}
        chatText={chatText}
        emojiBar={emojiBar}
        isRecording={isRecording}
        messagesEndRef={messagesEndRef}
        chatInputRef={chatInputRef}
        onClose={() => setActiveChatId(null)}
        onChatTextChange={setChatText}
        onEmojiClick={(emoji) => setChatText((prev) => `${prev}${emoji}`)}
        onAttachClick={() => chatInputRef.current?.click()}
        onAttachChange={handleChatAttachment}
        onToggleRecording={() => void toggleRecording()}
        onStartCall={(mode) => setActiveCall(activeContact ? { contactId: activeContact.id, mode } : null)}
        onSendText={sendChatText}
        onChatKeyDown={handleChatKeyDown}
      />

      <Modal open={storyDialogOpen} onClose={() => setStoryDialogOpen(false)} title="Publicar story">
        <ModalStack>
          <TextArea
            value={storyCaption}
            onChange={(event) => setStoryCaption(event.target.value)}
            placeholder="Escreva uma atualização curta para o story..."
          />

          {storyMedia ? (
            <StoryPreview>
              {storyMedia.type === 'image' ? (
                <img src={storyMedia.url} alt={storyMedia.name} />
              ) : (
                <video src={storyMedia.url} controls />
              )}
              <RemovePreviewButton
                type="button"
                aria-label="Remover mídia"
                onClick={() => setStoryMedia(null)}
                $tone="neutral"
              >
                <FiX />
              </RemovePreviewButton>
            </StoryPreview>
          ) : (
            <StoryPlaceholder>
              <SectionTitle>Adicione uma imagem ou vídeo</SectionTitle>
              <SectionText>
                Stories ficam mais fortes com mídia vertical ou um aviso curto.
              </SectionText>
            </StoryPlaceholder>
          )}

          <ComposerFooter>
            <ComposerActions>
              <AppButton
                type="button"
                $variant="outline"
                onClick={() => storyInputRef.current?.click()}
              >
                <FiPlayCircle />
                <span>Selecionar mídia</span>
              </AppButton>
            </ComposerActions>
            <AppButton
              type="button"
              onClick={publishStory}
              disabled={!storyCaption.trim() && !storyMedia}
            >
              Publicar story
            </AppButton>
          </ComposerFooter>

          <HiddenFileInput
            ref={storyInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={(event) => handleMediaSelection(event, 'story')}
          />
        </ModalStack>
      </Modal>

      <Modal
        open={!!selectedStory}
        onClose={() => setSelectedStory(null)}
        title={selectedStory?.author}
      >
        {selectedStory ? (
          <ModalStack>
            {selectedStory.media ? (
              <StoryPreview>
                {selectedStory.media.type === 'image' ? (
                  <img src={selectedStory.media.url} alt="" />
                ) : (
                  <video src={selectedStory.media.url} controls />
                )}
              </StoryPreview>
            ) : (
              <AccentStoryPlaceholder $accent={selectedStory.accent}>
                <AccentStoryTitle>{selectedStory.summary}</AccentStoryTitle>
              </AccentStoryPlaceholder>
            )}

            <StoryPreviewText>
              <strong>{selectedStory.summary}</strong>
              <StoryMeta>
                @{selectedStory.handle} • {selectedStory.createdAtLabel}
              </StoryMeta>
            </StoryPreviewText>
          </ModalStack>
        ) : null}
      </Modal>

      <CallDialog
        open={!!activeCall}
        mode={activeCall?.mode ?? null}
        callSeconds={callSeconds}
        callError={callError}
        isMicMuted={isMicMuted}
        isCameraEnabled={isCameraEnabled}
        videoRef={callVideoRef}
        onClose={() => setActiveCall(null)}
        onToggleMute={() => setIsMicMuted((prev) => !prev)}
        onToggleCamera={() => setIsCameraEnabled((prev) => !prev)}
      />
    </Page>
  )
}
