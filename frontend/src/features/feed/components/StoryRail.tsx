import { FiPlus } from 'react-icons/fi'
import styled from 'styled-components'
import { alpha } from '@/styles/color'
import type { StoryItem } from '@/features/feed/feedSocial'
import { AppButton, AvatarCircle, Card, Chip } from '@/components/ui/primitives'

type StoryRailProps = {
  stories: StoryItem[]
  onCreateStory: () => void
  onOpenStory: (story: StoryItem) => void
}

const Shell = styled(Card)`
  padding: 20px;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.06);

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 24px;
  }
`

const Header = styled.div`
  display: grid;
  gap: 14px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }
`

const Title = styled.h2`
  margin: 0;
  font-size: 1.35rem;
  font-weight: 900;
`

const Subtitle = styled.p`
  margin: 6px 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
`

const Rail = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 82%;
  gap: 16px;
  overflow-x: auto;
  padding-top: 18px;
  padding-bottom: 4px;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-auto-columns: 260px;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-auto-columns: 280px;
  }
`

const StoryCard = styled.button<{ $background?: string }>`
  position: relative;
  min-height: 190px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  color: #f8fafc;
  background: ${({ $background }) => $background ?? '#0f172a'};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    min-height: 210px;
  }
`

const StoryMedia = styled.div`
  position: absolute;
  inset: 0;

  img,
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const StoryOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.08) 0%, rgba(15, 23, 42, 0.86) 100%);
`

const StoryBody = styled.div`
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`

const StoryTop = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`

const StoryAuthor = styled.div`
  display: grid;
  gap: 3px;
`

const StoryName = styled.div`
  font-weight: 900;
`

const StoryHandle = styled.div`
  color: rgba(248, 250, 252, 0.78);
  font-size: 0.92rem;
`

const StoryText = styled.p`
  margin: 12px 0 0;
  line-height: 1.55;
`

const CreateCard = styled(StoryCard)`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.94) 0%, rgba(11, 110, 79, 0.9) 100%);
`

const CreateCopy = styled.div`
  display: grid;
  gap: 8px;
`

const CreateTitle = styled.div`
  font-weight: 900;
`

const CreateText = styled.p`
  margin: 0;
  color: rgba(248, 250, 252, 0.82);
`

const StoryAvatar = styled(AvatarCircle)`
  border: 2px solid ${alpha('#FFFFFF', 0.8)};
`

const StoryTimeChip = styled(Chip)`
  background: ${alpha('#0F172A', 0.36)};
  color: #f8fafc;
  border-color: transparent;
`

export function StoryRail({ stories, onCreateStory, onOpenStory }: StoryRailProps) {
  return (
    <Shell>
      <Header>
        <div>
          <Title>Stories em destaque</Title>
          <Subtitle>Atualizações rápidas que ficam no topo do radar da comunidade.</Subtitle>
        </div>
        <AppButton type="button" onClick={onCreateStory}>
          <FiPlus />
          <span>Publicar story</span>
        </AppButton>
      </Header>

      <Rail>
        <CreateCard type="button" onClick={onCreateStory}>
          <AvatarCircle $size={40} $background={alpha('#FFFFFF', 0.18)}>
            <FiPlus />
          </AvatarCircle>
          <CreateCopy>
            <CreateTitle>Seu story</CreateTitle>
            <CreateText>Compartilhe uma foto, vídeo ou um aviso rápido agora.</CreateText>
          </CreateCopy>
        </CreateCard>

        {stories.map((story) => (
          <StoryCard
            key={story.id}
            type="button"
            onClick={() => onOpenStory(story)}
            $background={story.media ? alpha('#0F172A', 0.8) : story.accent}
          >
            {story.media ? (
              <StoryMedia>
                {story.media.type === 'image' ? (
                  <img src={story.media.url} alt="" />
                ) : (
                  <video src={story.media.url} muted autoPlay loop />
                )}
              </StoryMedia>
            ) : null}
            <StoryOverlay />
            <StoryBody>
              <StoryTop>
                <StoryAvatar $size={42} $background={alpha('#FFFFFF', 0.18)}>
                  {story.author.slice(0, 1).toUpperCase()}
                </StoryAvatar>
                <StoryTimeChip>
                  {story.createdAtLabel}
                </StoryTimeChip>
              </StoryTop>
              <StoryAuthor>
                <StoryName>{story.author}</StoryName>
                <StoryHandle>@{story.handle}</StoryHandle>
                <StoryText>{story.summary}</StoryText>
              </StoryAuthor>
            </StoryBody>
          </StoryCard>
        ))}
      </Rail>
    </Shell>
  )
}
