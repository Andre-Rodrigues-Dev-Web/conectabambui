import { api } from '@/services/http/apiClient'

export type AuthUser = {
  id: string
  name: string
  email: string
  handle: string
  roles: string[]
  city?: string | null
  bairro?: string | null
  onboardingCompleted: boolean
}

export type AuthTokensResponse = {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

type ApiResponse<T> = {
  ok: boolean
  data?: T
  error?: { code: string; message: string; details?: unknown }
}

export const authApi = {
  async register(input: { name: string; email: string; phone: string; password: string }) {
    const res = await api.post<ApiResponse<{ user: AuthUser; tokens: AuthTokensResponse }>>(
      '/auth/register',
      input,
    )
    return res.data
  },
  async login(input: { login: string; password: string }) {
    const res = await api.post<ApiResponse<{ user: AuthUser; tokens: AuthTokensResponse }>>(
      '/auth/login',
      input,
    )
    return res.data
  },
  async me() {
    const res = await api.get<ApiResponse<{ user: AuthUser }>>('/auth/me')
    return res.data
  },
  async refresh(input: { refreshToken: string }) {
    const res = await api.post<
      ApiResponse<
        | AuthTokensResponse
        | {
            tokens: AuthTokensResponse
          }
      >
    >('/auth/refresh', input)
    return res.data
  },
  async logout(input: { refreshToken: string }) {
    const res = await api.post<ApiResponse<{ success: true }>>('/auth/logout', input)
    return res.data
  },
  async completeOnboarding(input: { bairro: string; interests: string }) {
    const res = await api.post<ApiResponse<{ user: AuthUser }>>('/users/me/onboarding', input)
    return res.data
  },
}
