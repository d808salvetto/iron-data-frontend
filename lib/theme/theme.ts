export type ColorToken = {_type?: string; hex?: string | null; alpha?: number | null} | null | undefined

export type ThemeColors = Record<string, ColorToken>

export type ThemeTypography = {
  fontSans?: string | null
  fontMono?: string | null
  displaySize?: string | null
  h1Size?: string | null
  h2Size?: string | null
  h3Size?: string | null
  bodySize?: string | null
  bodyLineHeight?: string | null
  labelTransform?: string | null
  labelTracking?: string | null
}

export type ThemeLayout = {
  containerMax?: string | null
  gutter?: string | null
  sectionGapLg?: string | null
  sectionGapSm?: string | null
}

export type ThemeShape = {
  radius?: string | null
  borderWidth?: string | null
}

export type ThemeMotion = {
  durationFast?: string | null
  durationBase?: string | null
  durationSlow?: string | null
  easingStandard?: string | null
}

export type Theme = {
  _id?: string
  name?: string | null
  styleKey?: string | null
  colors?: ThemeColors | null
  typography?: ThemeTypography | null
  layout?: ThemeLayout | null
  shape?: ThemeShape | null
  motion?: ThemeMotion | null
}

export type ActiveVertical = {
  _id?: string
  label?: string | null
  industry?: string | null
  theme?: Theme | null
  defaultCopy?: {
    ctaPrimary?: string | null
    ctaSecondary?: string | null
    tagline?: string | null
  } | null
}

export type ActiveThemeResult = {
  activeVertical?: ActiveVertical | null
  fallbackTheme?: Theme | null
}

const SAFE_CSS_VALUE = /^[a-zA-Z0-9(),. \-/%"'!#_]+$/
const FORBIDDEN_KEYWORDS = /(url\(|expression\(|@import|javascript:|<\s*script|<\s*style)/i
const MAX_CSS_VALUE_LENGTH = 256

function sanitizeCssValue(value: string | undefined | null): string | null {
  if (!value || typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > MAX_CSS_VALUE_LENGTH) return null
  if (!SAFE_CSS_VALUE.test(trimmed)) return null
  if (FORBIDDEN_KEYWORDS.test(trimmed)) return null
  return trimmed
}

function toCssColor(token: ColorToken, fallback: string): string {
  if (!token?.hex) return fallback
  const alpha = typeof token.alpha === 'number' ? token.alpha : 1
  if (alpha < 1) {
    return hexWithAlpha(token.hex, alpha)
  }
  return token.hex
}

function hexWithAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '')
  const expanded =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized
  const r = parseInt(expanded.slice(0, 2), 16)
  const g = parseInt(expanded.slice(2, 4), 16)
  const b = parseInt(expanded.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getActiveTheme(result: ActiveThemeResult | null | undefined): Theme | null {
  return result?.activeVertical?.theme || result?.fallbackTheme || null
}

export function buildThemeCss(theme: Theme | null): string {
  if (!theme) return ''
  const colors = theme.colors || {}
  const typo = theme.typography || {}
  const layout = theme.layout || {}
  const shape = theme.shape || {}
  const motion = theme.motion || {}

  const lines: string[] = []
  const push = (key: string, value: string | undefined | null) => {
    const safe = sanitizeCssValue(value)
    if (safe === null) return
    lines.push(`  ${key}: ${safe};`)
  }
  const pushColor = (key: string, value: ColorToken, fallback: string) => {
    const css = toCssColor(value, fallback)
    lines.push(`  ${key}: ${css};`)
  }

  pushColor('--color-background', colors.background, '#131313')
  pushColor('--color-surface', colors.surface, '#0A0A0A')
  pushColor('--color-surface-subtle', colors.surfaceSubtle, '#171717')
  pushColor('--color-surface-muted', colors.surfaceMuted, '#262626')
  pushColor('--color-surface-container-low', colors.surfaceContainerLow, '#1c1b1b')
  pushColor('--color-surface-container', colors.surfaceContainer, '#201f1f')
  pushColor('--color-surface-container-high', colors.surfaceContainerHigh, '#2a2a2a')
  pushColor('--color-surface-container-highest', colors.surfaceContainerHighest, '#353534')
  pushColor('--color-surface-variant', colors.surfaceVariant, '#353534')
  pushColor('--color-border-strong', colors.borderStrong, '#404040')
  pushColor('--color-border-subtle', colors.borderSubtle, '#1F1F1F')
  pushColor('--color-on-surface', colors.onSurface, '#e5e2e1')
  pushColor('--color-on-surface-variant', colors.onSurfaceVariant, '#d1c6ab')
  pushColor('--color-primary', colors.primary, '#FACC15')
  pushColor('--color-on-primary', colors.onPrimary, '#3c2f00')
  pushColor('--color-primary-container', colors.primaryContainer, '#ffecb9')
  pushColor('--color-on-primary-container', colors.onPrimaryContainer, '#231b00')
  pushColor('--color-success', colors.success, '#A7F3D0')
  pushColor('--color-warning', colors.warning, '#FCD34D')
  pushColor('--color-danger', colors.danger, '#FCA5A5')

  push('--font-sans-var', typo.fontSans)
  push('--font-mono-var', typo.fontMono)
  push('--text-display-size', typo.displaySize)
  push('--text-h1-size', typo.h1Size)
  push('--text-h2-size', typo.h2Size)
  push('--text-h3-size', typo.h3Size)
  push('--text-body-size', typo.bodySize)
  push('--text-body-line-height', typo.bodyLineHeight)
  push('--text-label-transform', typo.labelTransform)
  push('--text-label-tracking', typo.labelTracking)

  push('--container-max', layout.containerMax)
  push('--container-gutter', layout.gutter)
  push('--section-gap-lg', layout.sectionGapLg)
  push('--section-gap-sm', layout.sectionGapSm)

  push('--radius-base', shape.radius)
  push('--border-width', shape.borderWidth)

  push('--duration-fast', motion.durationFast)
  push('--duration-base', motion.durationBase)
  push('--duration-slow', motion.durationSlow)
  push('--easing-standard', motion.easingStandard)

  return `:root {\n${lines.join('\n')}\n}`
}
