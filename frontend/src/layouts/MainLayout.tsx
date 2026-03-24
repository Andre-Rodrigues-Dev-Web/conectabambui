import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { FiBell, FiCalendar, FiHome, FiLogOut, FiMenu, FiMessageCircle, FiPackage, FiSettings, FiShoppingBag, FiUsers } from 'react-icons/fi'
import { NavLink, Outlet } from 'react-router-dom'
import styled from 'styled-components'
import { IconButton } from '@/components/ui/primitives'
import { useAuth } from '@/features/auth/authContext'

type NavItem = {
  label: string
  to: string
  icon: ReactElement
}

const APP_BAR_HEIGHT = 72

const Shell = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background};
`

const TopBar = styled.header`
  position: fixed;
  inset: 0 0 auto;
  z-index: 1300;
  height: ${APP_BAR_HEIGHT}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 0 18px;
  }
`

const TopBarTitle = styled.h1`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const MenuButton = styled(IconButton)`
  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }
`

const HeaderActionLink = styled(NavLink)`
  display: inline-flex;
`

const Spacer = styled.div`
  flex: 1;
`

const SidebarOverlay = styled.button<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 1190;
  border: 0;
  background: ${({ theme }) => theme.colors.overlay};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    opacity 180ms ease,
    visibility 180ms ease;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }
`

const Sidebar = styled.aside<{ $open: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 1200;
  width: ${({ theme }) => theme.layout.navWidth};
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  transform: translateX(${({ $open }) => ($open ? '0' : '-104%')});
  transition: transform 180ms ease;
  display: flex;
  flex-direction: column;
  padding-top: ${APP_BAR_HEIGHT}px;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    transform: translateX(0);
  }
`

const SidebarHeader = styled.div`
  display: grid;
  gap: 4px;
  padding: 22px 20px 18px;
`

const Brand = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
`

const Welcome = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const Divider = styled.hr`
  margin: 0;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`

const NavList = styled.nav`
  display: grid;
  gap: 6px;
  padding: 14px 12px;
  flex: 1;
  overflow: auto;
`

const NavItemLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  font-weight: 600;
  transition:
    background 160ms ease,
    color 160ms ease;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceAlt};
  }

  &.active {
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};
  }
`

const SidebarFooter = styled.div`
  padding: 12px;
`

const LogoutButton = styled.button`
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  font-weight: 700;
  cursor: pointer;
`

const Main = styled.main`
  min-width: 0;
  padding: calc(${APP_BAR_HEIGHT}px + 18px) 16px 24px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: calc(${APP_BAR_HEIGHT}px + 20px) 20px 28px;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding-left: 24px;
    padding-right: 24px;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    margin-left: ${({ theme }) => theme.layout.navWidth};
    padding: calc(${APP_BAR_HEIGHT}px + 24px) 28px 32px;
  }
`

export function MainLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  const items = useMemo<NavItem[]>(
    () => [
      { label: 'Feed', to: '/feed', icon: <FiHome /> },
      { label: 'Grupos', to: '/grupos', icon: <FiUsers /> },
      { label: 'Marketplace', to: '/marketplace', icon: <FiShoppingBag /> },
      { label: 'Eventos', to: '/eventos', icon: <FiCalendar /> },
      { label: 'Empregos', to: '/empregos', icon: <FiPackage /> },
      { label: 'Notícias', to: '/noticias', icon: <FiHome /> },
      { label: 'Mensagens', to: '/mensagens', icon: <FiMessageCircle /> },
      { label: 'Notificações', to: '/notificacoes', icon: <FiBell /> },
      { label: 'Configurações', to: '/configuracoes', icon: <FiSettings /> },
    ],
    [],
  )

  return (
    <Shell>
      <TopBar>
        <MenuButton type="button" aria-label="Abrir menu" onClick={() => setOpen(true)}>
          <FiMenu />
        </MenuButton>
        <TopBarTitle>{user ? 'Painel' : 'ConectaBambuí'}</TopBarTitle>
        <Spacer />
        <HeaderActionLink to="/marketplace" aria-label="Marketplace">
          <IconButton type="button">
            <FiShoppingBag />
          </IconButton>
        </HeaderActionLink>
        <HeaderActionLink to="/notificacoes" aria-label="Notificações">
          <IconButton type="button">
            <FiBell />
          </IconButton>
        </HeaderActionLink>
      </TopBar>

      <SidebarOverlay type="button" aria-label="Fechar menu" $open={open} onClick={() => setOpen(false)} />

      <Sidebar $open={open}>
        <SidebarHeader>
          <Brand>ConectaBambuí</Brand>
          <Welcome>{user ? `Olá, ${user.name}` : 'Bem-vindo'}</Welcome>
        </SidebarHeader>
        <Divider />
        <NavList>
          {items.map((item) => (
            <NavItemLink key={item.to} to={item.to} onClick={() => setOpen(false)}>
              {item.icon}
              <span>{item.label}</span>
            </NavItemLink>
          ))}
        </NavList>
        <Divider />
        <SidebarFooter>
          <LogoutButton type="button" onClick={logout}>
            <FiLogOut />
            <span>Sair</span>
          </LogoutButton>
        </SidebarFooter>
      </Sidebar>

      <Main>
        <Outlet />
      </Main>
    </Shell>
  )
}
