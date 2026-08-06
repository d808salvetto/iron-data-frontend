const ALLOWED_HREF_SCHEME = /^(?:(?:https?:|mailto:|tel:)|\/|#)/i
const MAX_HREF_LENGTH = 2048

export function safeHref(href: string | null | undefined): string {
  if (!href || typeof href !== 'string') return '#'
  const trimmed = href.trim()
  if (trimmed.length === 0 || trimmed.length > MAX_HREF_LENGTH) return '#'
  return ALLOWED_HREF_SCHEME.test(trimmed) ? trimmed : '#'
}

export function isExternalHref(href: string | null | undefined): boolean {
  if (!href || typeof href !== 'string') return false
  return /^https?:\/\//i.test(href.trim())
}
