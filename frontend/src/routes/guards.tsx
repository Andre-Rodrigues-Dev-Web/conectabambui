import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { CenteredLoader } from '@/components/ui/CenteredLoader'
import { useAuth } from '@/features/auth/authContext'

export function AuthGuard({ children }: PropsWithChildren) {
  const { isAuthenticated, isBootstrapping } = useAuth()
  const location = useLocation()

  if (isBootstrapping) return <CenteredLoader />
  if (!isAuthenticated) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }

  return <>{children}</>
}

export function RoleGuard({
  children,
  allowed,
}: PropsWithChildren<{ allowed: string[] }>) {
  const { user } = useAuth()

  if (!user) return null
  const hasRole = user.roles.some((r) => allowed.includes(r))
  if (!hasRole) return <Navigate to="/feed" replace />

  return <>{children}</>
}
