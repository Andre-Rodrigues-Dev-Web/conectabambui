import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { authApi } from '@/features/auth/authApi'
import type { AuthTokensResponse, AuthUser } from '@/features/auth/authApi'
import { AUTH_UNAUTHORIZED_EVENT, isApiError } from '@/services/http/apiClient'
import { tokenStorage } from '@/services/http/tokenStorage'

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  isBootstrapping: boolean
  login: (input: { login: string; password: string }) => Promise<AuthUser>
  register: (input: { name: string; email: string; phone: string; password: string }) => Promise<AuthUser>
  logout: () => Promise<void>
  completeOnboarding: (input: { bairro: string; interests: string }) => Promise<AuthUser>
}

const AuthContext = createContext<AuthContextValue | null>(null)
let bootstrapPromise: Promise<AuthUser | null> | null = null

function extractApiMessage(err: unknown): string | null {
  if (!isApiError(err)) return null
  const data = err.response?.data as
    | { ok?: boolean; error?: { message?: string } }
    | undefined
  const message = data?.error?.message
  return typeof message === 'string' && message.trim() ? message : null
}

function persistTokens(tokens: AuthTokensResponse) {
  const expiresAt = Date.now() + tokens.expiresIn * 1000
  tokenStorage.set({ ...tokens, expiresAt })
}

function extractRefreshTokens(payload: Awaited<ReturnType<typeof authApi.refresh>>): AuthTokensResponse | null {
  if (!payload.ok || !payload.data) return null
  return 'tokens' in payload.data ? payload.data.tokens : payload.data
}

async function resolveBootstrapUser() {
  const tokens = tokenStorage.get()
  if (!tokens?.refreshToken) {
    tokenStorage.clear()
    return null
  }

  if (tokenStorage.isExpired(tokens)) {
    const refresh = await authApi.refresh({ refreshToken: tokens.refreshToken })
    const nextTokens = extractRefreshTokens(refresh)

    if (!nextTokens) throw new Error(refresh.error?.message ?? 'Falha ao restaurar sessão')
    persistTokens(nextTokens)
  }

  const me = await authApi.me()
  if (!me.ok || !me.data?.user) throw new Error(me.error?.message ?? 'Falha ao carregar sessão')
  return me.data.user
}

function getBootstrapPromise() {
  bootstrapPromise ??= resolveBootstrapUser().finally(() => {
    bootstrapPromise = null
  })
  return bootstrapPromise
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isBootstrapping, setIsBootstrapping] = useState(true)

  useEffect(() => {
    let active = true
    const bootstrap = async () => {
      const tokens = tokenStorage.get()
      if (!tokens?.refreshToken) {
        tokenStorage.clear()
        if (active) setIsBootstrapping(false)
        return
      }

      try {
        const nextUser = await getBootstrapPromise()
        if (active) setUser(nextUser)
      } catch {
        tokenStorage.clear()
        if (active) setUser(null)
      } finally {
        if (active) setIsBootstrapping(false)
      }
    }
    void bootstrap()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onUnauthorized = () => {
      tokenStorage.clear()
      setUser(null)
      setIsBootstrapping(false)
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized)
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isBootstrapping,
      async login(input) {
        try {
          const res = await authApi.login(input)
          if (!res.ok || !res.data) throw new Error(res.error?.message ?? 'Falha ao entrar')
          persistTokens(res.data.tokens)
          setUser(res.data.user)
          return res.data.user
        } catch (e) {
          const message = extractApiMessage(e)
          throw new Error(message ?? 'Falha ao entrar')
        }
      },
      async register(input) {
        try {
          const res = await authApi.register(input)
          if (!res.ok || !res.data) throw new Error(res.error?.message ?? 'Falha ao criar conta')
          persistTokens(res.data.tokens)
          setUser(res.data.user)
          return res.data.user
        } catch (e) {
          const message = extractApiMessage(e)
          throw new Error(message ?? 'Falha ao criar conta')
        }
      },
      async logout() {
        const tokens = tokenStorage.get()
        tokenStorage.clear()
        setUser(null)
        if (tokens?.refreshToken) {
          try {
            await authApi.logout({ refreshToken: tokens.refreshToken })
          } catch (e) {
            void e
          }
        }
      },
      async completeOnboarding(input) {
        try {
          const res = await authApi.completeOnboarding(input)
          if (!res.ok || !res.data?.user) throw new Error(res.error?.message ?? 'Falha no onboarding')
          setUser(res.data.user)
          return res.data.user
        } catch (e) {
          const message = extractApiMessage(e)
          throw new Error(message ?? 'Falha no onboarding')
        }
      },
    }),
    [isBootstrapping, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('AuthProvider ausente')
  return ctx
}
