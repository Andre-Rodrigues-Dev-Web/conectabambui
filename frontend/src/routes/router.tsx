import { lazy, Suspense } from 'react'
import type { ReactElement } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '@/layouts/MainLayout'
import { AuthGuard, RoleGuard } from '@/routes/guards'
import { CenteredLoader } from '@/components/ui/CenteredLoader'

const PublicHomePage = lazy(() => import('@/pages/PublicHomePage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'))
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage'))

const FeedPage = lazy(() => import('@/features/feed/pages/FeedPage'))
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'))
const PlaceholderPage = lazy(() => import('@/pages/PlaceholderPage'))
const AdminDashboardPage = lazy(() => import('@/features/admin/pages/AdminDashboardPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function withLoader(element: ReactElement) {
  return <Suspense fallback={<CenteredLoader />}>{element}</Suspense>
}

export const appRouter = createBrowserRouter([
    {
      path: '/',
      element: withLoader(<PublicHomePage />),
    },
    { path: '/login', element: withLoader(<LoginPage />) },
    { path: '/cadastro', element: withLoader(<RegisterPage />) },
    { path: '/onboarding', element: withLoader(<OnboardingPage />) },
    {
      element: (
        <AuthGuard>
          <MainLayout />
        </AuthGuard>
      ),
      children: [
        { path: '/feed', element: withLoader(<FeedPage />) },
        { path: '/perfil/:handle?', element: withLoader(<ProfilePage />) },
        {
          path: '/grupos',
          element: withLoader(<PlaceholderPage title="Grupos" />),
        },
        {
          path: '/marketplace',
          element: withLoader(<PlaceholderPage title="Marketplace" />),
        },
        {
          path: '/eventos',
          element: withLoader(<PlaceholderPage title="Eventos" />),
        },
        {
          path: '/empregos',
          element: withLoader(<PlaceholderPage title="Empregos" />),
        },
        {
          path: '/noticias',
          element: withLoader(<PlaceholderPage title="Notícias" />),
        },
        {
          path: '/mensagens',
          element: withLoader(<PlaceholderPage title="Mensagens" />),
        },
        {
          path: '/notificacoes',
          element: withLoader(<PlaceholderPage title="Notificações" />),
        },
        {
          path: '/configuracoes',
          element: withLoader(<PlaceholderPage title="Configurações" />),
        },
        {
          path: '/admin',
          element: (
            <RoleGuard allowed={['admin', 'moderator', 'support']}>
              {withLoader(<AdminDashboardPage />)}
            </RoleGuard>
          ),
        },
        { index: true, element: <Navigate to="/feed" replace /> },
      ],
    },
    { path: '*', element: withLoader(<NotFoundPage />) },
  ])
