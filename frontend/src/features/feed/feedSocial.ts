import type { FeedMedia } from '@/features/feed/feedApi'

export type ComposerMedia = FeedMedia & {
  name: string
}

export type StoryItem = {
  id: string
  author: string
  handle: string
  accent: string
  summary: string
  createdAtLabel: string
  media?: FeedMedia
  isOwn?: boolean
}

export type ChatMessage = {
  id: string
  author: 'self' | 'contact'
  kind: 'text' | 'image' | 'video' | 'file' | 'audio'
  text?: string
  url?: string
  fileName?: string
  sentAt: string
}

export type OnlineContact = {
  id: string
  name: string
  handle: string
  role: string
  mood: string
  status: 'online' | 'away'
  avatarColor: string
  messages: ChatMessage[]
}

export type ActiveCall = {
  contactId: string
  mode: 'voice' | 'video'
}

export const emojiBar = ['😀', '🔥', '👏', '❤️', '🎉', '🤝', '😂']

export const storyAccents = [
  'linear-gradient(135deg, #0B6E4F 0%, #38A169 55%, #B8E986 100%)',
  'linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #7DD3FC 100%)',
  'linear-gradient(135deg, #7C2D12 0%, #EA580C 55%, #FDBA74 100%)',
  'linear-gradient(135deg, #4C1D95 0%, #9333EA 55%, #F0ABFC 100%)',
] as const

export const initialStories: StoryItem[] = [
  {
    id: 'story-1',
    author: 'Prefeitura em Rede',
    handle: 'prefeitura',
    accent: storyAccents[0],
    summary: 'Agenda de vacinação e campanha de saúde atualizada para o fim de semana.',
    createdAtLabel: 'há 12 min',
  },
  {
    id: 'story-2',
    author: 'Circuito Cultural',
    handle: 'cultura.bambui',
    accent: storyAccents[1],
    summary: 'Bastidores do festival com ensaio aberto no centro histórico.',
    createdAtLabel: 'há 27 min',
  },
  {
    id: 'story-3',
    author: 'Mercado Local',
    handle: 'mercado.local',
    accent: storyAccents[2],
    summary: 'Chegada de produtos frescos direto dos produtores da região.',
    createdAtLabel: 'há 41 min',
  },
]

export const initialContacts: OnlineContact[] = [
  {
    id: 'contact-1',
    name: 'Marina Rocha',
    handle: 'marina.rocha',
    role: 'Jornalista local',
    mood: 'Cobrindo novidades do centro',
    status: 'online',
    avatarColor: '#0B6E4F',
    messages: [
      {
        id: 'msg-1',
        author: 'contact',
        kind: 'text',
        text: 'Estou online. Se quiser, me chama para alinhar a cobertura do evento.',
        sentAt: '19:42',
      },
    ],
  },
  {
    id: 'contact-2',
    name: 'Lucas Andrade',
    handle: 'lucas.andrade',
    role: 'Fotógrafo',
    mood: 'Separando cliques do fim de tarde',
    status: 'online',
    avatarColor: '#1E3A8A',
    messages: [
      {
        id: 'msg-2',
        author: 'contact',
        kind: 'text',
        text: 'Posso mandar as fotos da praça por aqui.',
        sentAt: '19:55',
      },
    ],
  },
  {
    id: 'contact-3',
    name: 'Ana Paula',
    handle: 'ana.paula',
    role: 'Empreendedora',
    mood: 'Atendendo pedidos no marketplace',
    status: 'online',
    avatarColor: '#7C2D12',
    messages: [
      {
        id: 'msg-3',
        author: 'contact',
        kind: 'text',
        text: 'Acabei de entrar. Se quiser, te ligo para falar da campanha.',
        sentAt: '20:01',
      },
    ],
  },
  {
    id: 'contact-4',
    name: 'Edu Freitas',
    handle: 'edu.freitas',
    role: 'Músico',
    mood: 'Ensaiando repertório',
    status: 'away',
    avatarColor: '#4C1D95',
    messages: [
      {
        id: 'msg-4',
        author: 'contact',
        kind: 'text',
        text: 'Fico por aqui mais tarde. Me chama no chat.',
        sentAt: '20:10',
      },
    ],
  },
]

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function clockLabel(date = new Date()) {
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function callDurationLabel(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

export function createMediaPreview(file: File, url: string): ComposerMedia | null {
  if (file.type.startsWith('image/')) {
    return { id: createId(), name: file.name, type: 'image', url }
  }

  if (file.type.startsWith('video/')) {
    return { id: createId(), name: file.name, type: 'video', url }
  }

  return null
}

export function createChatMessageFromFile(file: File, url: string): ChatMessage {
  if (file.type.startsWith('image/')) {
    return { id: createId(), author: 'self', kind: 'image', url, fileName: file.name, sentAt: clockLabel() }
  }

  if (file.type.startsWith('video/')) {
    return { id: createId(), author: 'self', kind: 'video', url, fileName: file.name, sentAt: clockLabel() }
  }

  if (file.type.startsWith('audio/')) {
    return { id: createId(), author: 'self', kind: 'audio', url, fileName: file.name, sentAt: clockLabel() }
  }

  return { id: createId(), author: 'self', kind: 'file', url, fileName: file.name, sentAt: clockLabel() }
}
