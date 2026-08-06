import Link from 'next/link'
import Icon from './Icon'
import {getNavigation, getSiteSettings} from '@/lib/sanity'
import {safeHref} from '@/lib/safe-href'

type FooterLink = {label?: string | null; href?: string | null}
type SocialLink = {platform?: string | null; url?: string | null}

const SOCIAL_ICONS: Record<string, string> = {
  Instagram: 'photo_camera',
  Facebook: 'group',
  WhatsApp: 'chat',
  Twitter: 'alternate_email',
  LinkedIn: 'work',
  YouTube: 'play_circle',
  TikTok: 'music_note',
  Web: 'public',
  Podcast: 'podcasts',
  Video: 'video_library',
}

export default async function Footer() {
  const [nav, settings] = await Promise.all([getNavigation(), getSiteSettings()])
  const n = nav as
    | {footerLinks?: FooterLink[]; footerText?: string | null}
    | null
  const s = settings as
    | {title?: string | null; socialLinks?: SocialLink[]}
    | null
  const links = n?.footerLinks || []
  const social = s?.socialLinks || []
  const brand = s?.title || 'IRON & DATA'

  return (
    <footer className="bg-surface-container-lowest border-t border-border-strong">
      <div className="max-w-[var(--container-max)] mx-auto px-[var(--container-gutter)] py-12 flex flex-col gap-12">
        <div className="flex flex-col items-center text-center gap-6">
          <div
            className="font-bold text-on-surface uppercase tracking-[var(--text-label-tracking)]"
            style={{fontSize: '1.5rem'}}
          >
            {brand}
          </div>
          {social.length > 0 && (
            <div className="flex justify-center gap-6 text-on-surface-variant">
              {social.map((soc, i) =>
                soc.url && soc.platform ? (
                  <a
                    key={`${soc.url}-${i}`}
                    href={safeHref(soc.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.platform}
                    className="hover:text-primary transition-colors"
                  >
                    <Icon
                      name={SOCIAL_ICONS[soc.platform] || 'public'}
                      size={24}
                    />
                  </a>
                ) : null,
              )}
            </div>
          )}
        </div>

        {links.length > 0 && (
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {links.map((link, i) =>
              link.href && link.label ? (
                <Link
                  key={`${link.href}-${i}`}
                  href={safeHref(link.href)}
                  className="text-on-surface-variant hover:text-primary transition-colors"
                  style={{fontSize: '1rem'}}
                >
                  {link.label}
                </Link>
              ) : null,
            )}
          </nav>
        )}

        {n?.footerText && (
          <p
            className="text-center text-on-surface-variant/50 uppercase tracking-[var(--text-label-tracking)] max-w-xs mx-auto"
            style={{fontSize: '0.75rem'}}
          >
            {n.footerText}
          </p>
        )}
      </div>
    </footer>
  )
}
