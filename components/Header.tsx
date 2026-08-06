import Link from 'next/link'
import {getActiveThemeResult, getNavigation, getSiteSettings} from '@/lib/sanity'
import {getActiveTheme} from '@/lib/theme/theme'
import {safeHref} from '@/lib/safe-href'
import MobileMenu from './MobileMenu'

type HeaderLink = {label?: string | null; href?: string | null}
type SiteSettings = {title?: string | null; activeVertical?: {defaultCopy?: {ctaPrimary?: string | null}} | null}

export default async function Header() {
  const [settings, nav, themeResult] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getActiveThemeResult(),
  ])
  const s = settings as SiteSettings | null
  const siteTitle = s?.title || 'IRON & DATA'
  const headerLinks = ((nav as {headerLinks?: HeaderLink[]} | null)?.headerLinks ||
    []) as HeaderLink[]

  const vertical = themeResult as
    | {activeVertical?: {defaultCopy?: {ctaPrimary?: string | null}; label?: string | null} | null}
    | null
  const ctaText = vertical?.activeVertical?.defaultCopy?.ctaPrimary || 'JOIN NOW'
  const ctaLink = '/catalogo'

  const theme = getActiveTheme(themeResult as never)

  return (
    <header
      className="fixed top-0 left-0 w-full z-50 bg-surface border-b border-border-subtle"
      data-theme-style={theme?.styleKey || 'default'}
    >
      <div className="mx-auto flex max-w-[var(--container-max)] items-center justify-between px-[var(--container-gutter)] py-4">
        <Link
          href="/"
          className="font-bold uppercase tracking-[var(--text-label-tracking)] text-primary hover:text-primary transition-colors"
          style={{fontSize: '1.125rem'}}
        >
          {siteTitle}
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {headerLinks.map((link, i) =>
            link.href && link.label ? (
              <Link
                key={`${link.href}-${i}`}
                href={safeHref(link.href)}
                className="text-sm font-medium text-on-surface hover:text-primary transition-colors duration-[var(--duration-fast)]"
              >
                {link.label}
              </Link>
            ) : null,
          )}
          <Link
            href={ctaLink}
            className="bg-primary text-on-primary px-4 py-2 font-bold uppercase tracking-[var(--text-label-tracking)] text-xs hover:bg-primary-container transition-colors"
          >
            {ctaText}
          </Link>
        </nav>
        <MobileMenu
          links={headerLinks}
          brand={siteTitle}
          ctaText={ctaText}
          ctaLink={ctaLink}
        />
      </div>
    </header>
  )
}
