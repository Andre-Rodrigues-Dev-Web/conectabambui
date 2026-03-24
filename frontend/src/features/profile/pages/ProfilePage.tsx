import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import styled from 'styled-components'
import { profileApi } from '@/features/profile/profileApi'
import type { UserProfile } from '@/features/profile/profileApi'
import { AlertBox, Card, Chip, SkeletonBlock } from '@/components/ui/primitives'

const Shell = styled.div`
  display: grid;
  gap: 20px;
`

const Panel = styled(Card)`
  padding: 24px;
`

const Header = styled.div`
  display: grid;
  gap: 4px;
`

const Title = styled.h1`
  margin: 0;
  font-size: 2rem;
  font-weight: 900;
  word-break: break-word;
`

const Handle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const Bio = styled.p`
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.7;
`

const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`

const Verified = styled.span`
  color: ${({ theme }) => theme.colors.primary};
`

const SkeletonColumn = styled.div`
  display: grid;
  gap: 12px;
`

const ContentColumn = styled.div`
  display: grid;
  gap: 20px;
`

export default function ProfilePage() {
  const { handle } = useParams()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const res = handle ? await profileApi.getByHandle(handle) : await profileApi.getMe()
        if (!res.ok || !res.data) throw new Error(res.error?.message ?? 'Falha ao carregar perfil')
        if (!active) return
        setProfile(res.data.profile)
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
    }
  }, [handle])

  return (
    <Shell>
      {error && <AlertBox $tone="error">{error}</AlertBox>}

      {isLoading ? (
        <Panel>
          <SkeletonColumn>
            <SkeletonBlock $width="40%" />
            <SkeletonBlock $width="60%" />
            <SkeletonBlock $height={80} />
          </SkeletonColumn>
        </Panel>
      ) : profile ? (
        <Panel>
          <ContentColumn>
            <Header>
              <Title>
                {profile.name} {profile.verified ? <Verified>✓</Verified> : null}
              </Title>
              <Handle>@{profile.handle}</Handle>
            </Header>

            <Bio>{profile.bio ?? 'Sem biografia ainda.'}</Bio>

            <ChipRow>
              {profile.city ? <Chip>{profile.city}</Chip> : null}
              {profile.bairro ? <Chip>{profile.bairro}</Chip> : null}
              {profile.profession ? <Chip>{profile.profession}</Chip> : null}
            </ChipRow>

            {profile.interests.length > 0 ? (
              <ChipRow>
                {profile.interests.map((item) => (
                  <Chip key={item} $outlined>
                    {item}
                  </Chip>
                ))}
              </ChipRow>
            ) : null}
          </ContentColumn>
        </Panel>
      ) : (
        <Panel>
          <Title>Perfil indisponível</Title>
        </Panel>
      )}
    </Shell>
  )
}
