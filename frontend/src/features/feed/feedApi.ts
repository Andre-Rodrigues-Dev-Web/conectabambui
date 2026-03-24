import { api } from '@/services/http/apiClient'

export type FeedMedia = {
  id: string
  type: 'image' | 'video'
  url: string
}

export type FeedPost = {
  id: string
  content: string
  createdAt: string
  media?: FeedMedia[]
  author: {
    id: string
    name: string
    handle: string
  }
  stats: {
    reactions: number
    comments: number
  }
}

type ApiResponse<T> = {
  ok: boolean
  data?: T
  error?: { code: string; message: string; details?: unknown }
  meta?: { page?: number; pageSize?: number; nextCursor?: string | null }
}

export const feedApi = {
  async list(cursor?: string | null) {
    const res = await api.get<ApiResponse<{ items: FeedPost[]; nextCursor: string | null }>>(
      '/feed',
      { params: cursor ? { cursor } : undefined },
    )
    return res.data
  },
  async createPost(input: { content: string }) {
    const res = await api.post<ApiResponse<{ post: FeedPost }>>('/posts', input)
    return res.data
  },
}
