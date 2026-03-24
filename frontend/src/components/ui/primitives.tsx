import styled, { css, keyframes } from 'styled-components'
import type { AppTheme } from '@/theme/theme'

type ButtonVariant = 'solid' | 'outline' | 'ghost'
type ButtonTone = 'primary' | 'danger' | 'neutral'
type AlertTone = 'error' | 'warning' | 'success' | 'info'
type ChipTone = 'default' | 'success' | 'warning' | 'primary' | 'danger'

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`

const shimmer = keyframes`
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
`

function buttonColors(theme: AppTheme, variant: ButtonVariant, tone: ButtonTone) {
  if (tone === 'danger') {
    if (variant === 'outline') {
      return {
        background: 'transparent',
        color: theme.colors.danger,
        border: theme.colors.danger,
      }
    }

    if (variant === 'ghost') {
      return {
        background: theme.colors.dangerSoft,
        color: theme.colors.danger,
        border: 'transparent',
      }
    }

    return {
      background: theme.colors.danger,
      color: '#FFFFFF',
      border: theme.colors.danger,
    }
  }

  if (tone === 'neutral') {
    if (variant === 'outline') {
      return {
        background: 'transparent',
        color: theme.colors.text,
        border: theme.colors.borderStrong,
      }
    }

    if (variant === 'ghost') {
      return {
        background: theme.colors.surfaceAlt,
        color: theme.colors.text,
        border: 'transparent',
      }
    }

    return {
      background: theme.colors.text,
      color: '#FFFFFF',
      border: theme.colors.text,
    }
  }

  if (variant === 'outline') {
    return {
      background: 'transparent',
      color: theme.colors.primary,
      border: theme.colors.primary,
    }
  }

  if (variant === 'ghost') {
    return {
      background: theme.colors.primarySoft,
      color: theme.colors.primary,
      border: 'transparent',
    }
  }

  return {
    background: theme.colors.primary,
    color: '#FFFFFF',
    border: theme.colors.primary,
  }
}

function chipColors(theme: AppTheme, tone: ChipTone, outlined: boolean) {
  const palette = {
    default: theme.colors.surfaceAlt,
    success: theme.colors.successSoft,
    warning: theme.colors.warningSoft,
    primary: theme.colors.primarySoft,
    danger: theme.colors.dangerSoft,
  }

  const text = {
    default: theme.colors.text,
    success: theme.colors.success,
    warning: theme.colors.warning,
    primary: theme.colors.primary,
    danger: theme.colors.danger,
  }

  return {
    background: outlined ? 'transparent' : palette[tone],
    color: text[tone],
    border: outlined ? text[tone] : theme.colors.border,
  }
}

function alertColors(theme: AppTheme, tone: AlertTone) {
  const colors = {
    error: {
      background: theme.colors.dangerSoft,
      border: theme.colors.danger,
      color: theme.colors.danger,
    },
    warning: {
      background: theme.colors.warningSoft,
      border: theme.colors.warning,
      color: theme.colors.warning,
    },
    success: {
      background: theme.colors.successSoft,
      border: theme.colors.success,
      color: theme.colors.success,
    },
    info: {
      background: theme.colors.primarySoft,
      border: theme.colors.primary,
      color: theme.colors.primary,
    },
  }

  return colors[tone]
}

export const AppButton = styled.button<{
  $variant?: ButtonVariant
  $tone?: ButtonTone
  $fullWidth?: boolean
}>`
  ${({ theme, $variant = 'solid', $tone = 'primary', $fullWidth }) => {
    const colors = buttonColors(theme, $variant, $tone)

    return css`
      width: ${$fullWidth ? '100%' : 'auto'};
      min-height: 48px;
      padding: 0 18px;
      border-radius: ${theme.radii.md};
      border: 1px solid ${colors.border};
      background: ${colors.background};
      color: ${colors.color};
      font: inherit;
      font-weight: 700;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      text-decoration: none;
      cursor: pointer;
      transition:
        transform 160ms ease,
        box-shadow 160ms ease,
        border-color 160ms ease,
        background 160ms ease;

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: ${theme.shadows.soft};
      }

      &:focus-visible {
        outline: 3px solid ${theme.colors.focus};
        outline-offset: 2px;
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
      }
    `
  }}
`

export const IconButton = styled.button<{
  $tone?: ButtonTone
  $active?: boolean
}>`
  ${({ theme, $tone = 'primary', $active = false }) => {
    const colors = buttonColors(theme, $active ? 'solid' : 'ghost', $tone)

    return css`
      width: 42px;
      height: 42px;
      border-radius: ${theme.radii.pill};
      border: 1px solid ${colors.border};
      background: ${colors.background};
      color: ${colors.color};
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition:
        transform 160ms ease,
        background 160ms ease;

      &:hover:not(:disabled) {
        transform: translateY(-1px);
      }

      &:focus-visible {
        outline: 3px solid ${theme.colors.focus};
        outline-offset: 2px;
      }

      &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    `
  }}
`

const fieldBase = css`
  width: 100%;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.focus};
  }
`

export const TextInput = styled.input`
  ${fieldBase};
  min-height: 52px;
  padding: 0 16px;
`

export const TextArea = styled.textarea`
  ${fieldBase};
  min-height: 120px;
  padding: 14px 16px;
  resize: vertical;
`

export const Field = styled.label`
  display: grid;
  gap: 8px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.95rem;
  font-weight: 600;
`

export const FieldHint = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.92rem;
  font-weight: 500;
`

export const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.card};
`

export const AlertBox = styled.div<{ $tone?: AlertTone }>`
  ${({ theme, $tone = 'error' }) => {
    const colors = alertColors(theme, $tone)

    return css`
      padding: 14px 16px;
      border-radius: ${theme.radii.md};
      border: 1px solid ${colors.border};
      background: ${colors.background};
      color: ${colors.color};
      font-weight: 600;
    `
  }}
`

export const Chip = styled.span<{
  $tone?: ChipTone
  $outlined?: boolean
}>`
  ${({ theme, $tone = 'default', $outlined = false }) => {
    const colors = chipColors(theme, $tone, $outlined)

    return css`
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 30px;
      padding: 0 12px;
      border-radius: ${theme.radii.pill};
      border: 1px solid ${colors.border};
      background: ${colors.background};
      color: ${colors.color};
      font-size: 0.82rem;
      font-weight: 700;
      white-space: nowrap;
    `
  }}
`

export const Divider = styled.hr`
  margin: 0;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`

export const AvatarCircle = styled.div<{
  $size?: number
  $background?: string
}>`
  ${({ $size = 44, $background }) => css`
    width: ${$size}px;
    height: ${$size}px;
    border-radius: 50%;
    background: ${$background ?? '#0B6E4F'};
    color: #ffffff;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  `}
`

export const PageContainer = styled.div<{ $maxWidth?: string }>`
  width: min(100%, ${({ $maxWidth = '1180px' }) => $maxWidth});
  margin: 0 auto;
`

export const Spinner = styled.div<{
  $size?: number
}>`
  ${({ theme, $size = 34 }) => css`
    width: ${$size}px;
    height: ${$size}px;
    border-radius: 50%;
    border: 3px solid ${theme.colors.primarySoft};
    border-top-color: ${theme.colors.primary};
    animation: ${spin} 0.85s linear infinite;
  `}
`

export const SkeletonBlock = styled.div<{
  $height?: number
  $width?: string
}>`
  ${({ theme, $height = 16, $width = '100%' }) => css`
    width: ${$width};
    height: ${$height}px;
    border-radius: ${theme.radii.md};
    background:
      linear-gradient(
        90deg,
        ${theme.colors.surfaceAlt} 0%,
        ${theme.colors.surface} 50%,
        ${theme.colors.surfaceAlt} 100%
      );
    background-size: 200% 100%;
    animation: ${shimmer} 1.4s ease infinite;
  `}
`
