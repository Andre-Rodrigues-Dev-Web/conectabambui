export function alpha(hex: string, opacity: number) {
  const normalized = hex.replace('#', '')

  if (normalized.length !== 6) return hex

  const value = parseInt(normalized, 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255

  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}
