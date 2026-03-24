import { api } from '@/services/http/apiClient'

export type UserProfile = {
  userId: string
  handle: string
  name: string
  bio: string | null
  city: string | null
  bairro: string | null
  profession: string | null
  interests: string[]
  verified: boolean
}

type ApiResponse<T> = {
  ok: boolean
  data?: T
  error?: { code: string; message: string; details?: unknown }
}

export const profileApi = {
  async getByHandle(handle: string) {
    const res = await api.get<ApiResponse<{ profile: UserProfile }>>(`/profiles/${handle}`)
    return res.data
  },
  async getMe() {
    const res = await api.get<ApiResponse<{ profile: UserProfile }>>('/profiles/me')
    return res.data
  },
}

