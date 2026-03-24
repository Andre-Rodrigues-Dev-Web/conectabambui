import styled from 'styled-components'
import { alpha } from '@/styles/color'
import type { FeedPost } from '@/features/feed/feedApi'
import { AvatarCircle, Card, Chip } from '@/components/ui/primitives'

const Shell = styled(Card)`
  padding: 20px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 24px;
  }
`

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`

const AuthorMeta = styled.div`
  min-width: 0;
  display: grid;
  gap: 4px;
`

const AuthorName = styled.div`
  font-weight: 800;
`

const AuthorHandle = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.95rem;
`

const Content = styled.p`
  margin: 18px 0 0;
  white-space: pre-wrap;
  line-height: 1.7;
`

const MediaGrid = styled.div<{ $count: number }>`
  display: grid;
  gap: 10px;
  margin-top: 18px;
  grid-template-columns: 1fr;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: ${({ $count }) => ($count === 1 ? '1fr' : 'repeat(2, 1fr)')};
  }
`

const MediaCard = styled.div`
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
  min-height: 200px;
  background: ${({ theme }) => alpha(theme.colors.text, 0.04)};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    min-height: 220px;
  }

  img,
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const Stats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
`

export function FeedPostCard({ post }: { post: FeedPost }) {
  return (
    <Shell>
      <Header>
        <AvatarCircle>{post.author.name.slice(0, 1).toUpperCase()}</AvatarCircle>
        <AuthorMeta>
          <AuthorName>{post.author.name}</AuthorName>
          <AuthorHandle>
            @{post.author.handle} • {new Date(post.createdAt).toLocaleString('pt-BR')}
          </AuthorHandle>
        </AuthorMeta>
      </Header>

      {post.content ? <Content>{post.content}</Content> : null}

      {post.media && post.media.length > 0 ? (
        <MediaGrid $count={post.media.length}>
          {post.media.map((media) => (
            <MediaCard key={media.id}>
              {media.type === 'image' ? (
                <img src={media.url} alt="" />
              ) : (
                <video src={media.url} controls />
              )}
            </MediaCard>
          ))}
        </MediaGrid>
      ) : null}

      <Stats>
        <Chip>{post.stats.reactions} reações</Chip>
        <Chip>{post.stats.comments} comentários</Chip>
        {post.media && post.media.length > 0 ? (
          <Chip $tone="success" $outlined>
            {post.media.length} mídia{post.media.length > 1 ? 's' : ''}
          </Chip>
        ) : null}
      </Stats>
    </Shell>
  )
}
