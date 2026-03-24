import styled from 'styled-components'
import { alpha } from '@/styles/color'
import type { OnlineContact } from '@/features/feed/feedSocial'
import { AvatarCircle, Card, Chip } from '@/components/ui/primitives'

type OnlineContactsSidebarProps = {
  contacts: OnlineContact[]
  activeChatId: string | null
  onOpenChat: (contactId: string) => void
}

const Shell = styled(Card)`
  padding: 20px;
  overflow: hidden;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 24px;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.xl}) {
    position: fixed;
    top: 96px;
    right: 24px;
    bottom: 24px;
    width: ${({ theme }) => theme.layout.contactsSidebar};
    max-height: calc(100vh - 120px);
    z-index: 1200;
  }
`

const Header = styled.div`
  display: grid;
  gap: 6px;
`

const Title = styled.h2`
  margin: 0;
  font-size: 1.35rem;
  font-weight: 900;
`

const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const List = styled.div`
  display: grid;
  gap: 10px;
  margin-top: 18px;

  @media (min-width: ${({ theme }) => theme.breakpoints.xl}) {
    max-height: calc(100vh - 230px);
    overflow: auto;
    padding-right: 4px;
  }
`

const ContactCard = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ theme, $active }) => ($active ? alpha(theme.colors.primary, 0.38) : theme.colors.border)};
  background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : alpha('#FFFFFF', 0.86))};
  cursor: pointer;
  text-align: left;
`

const AvatarWrap = styled.div`
  position: relative;
`

const Presence = styled.span<{ $status: OnlineContact['status'] }>`
  position: absolute;
  right: 2px;
  bottom: 2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: ${({ $status }) => ($status === 'online' ? '#22C55E' : '#F59E0B')};
`

const ContactMeta = styled.div`
  min-width: 0;
  flex: 1;
  display: grid;
  gap: 3px;
`

const ContactName = styled.div`
  font-weight: 800;
`

const ContactRole = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.95rem;
`

const ContactMood = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.82rem;
`

export function OnlineContactsSidebar({
  contacts,
  activeChatId,
  onOpenChat,
}: OnlineContactsSidebarProps) {
  return (
    <Shell>
      <Header>
        <Title>Contatos online</Title>
        <Subtitle>Abra um chat lateral, envie mídia e dispare chamadas por voz ou vídeo.</Subtitle>
      </Header>

      <List>
        {contacts.map((contact) => (
          <ContactCard
            key={contact.id}
            type="button"
            $active={activeChatId === contact.id}
            onClick={() => onOpenChat(contact.id)}
          >
            <AvatarWrap>
              <AvatarCircle $background={contact.avatarColor}>
                {contact.name.slice(0, 1).toUpperCase()}
              </AvatarCircle>
              <Presence $status={contact.status} />
            </AvatarWrap>

            <ContactMeta>
              <ContactName>{contact.name}</ContactName>
              <ContactRole>{contact.role}</ContactRole>
              <ContactMood>{contact.mood}</ContactMood>
            </ContactMeta>

            <Chip $tone={contact.status === 'online' ? 'success' : 'warning'} $outlined>
              {contact.status === 'online' ? 'online' : 'ocupado'}
            </Chip>
          </ContactCard>
        ))}
      </List>
    </Shell>
  )
}
