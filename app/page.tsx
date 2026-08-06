import Image from 'next/image'
import Link from 'next/link'
import type {Metadata} from 'next'
import {getHomePage, urlFor} from '@/lib/sanity'
import {safeHref} from '@/lib/safe-href'
import Icon from '@/components/Icon'

type Benefit = {
  _key?: string
  icon?: string | null
  title?: string | null
  description?: string | null
}

type StatsSection = {
  title?: string | null
  subtitle?: string | null
  statNumber?: string | null
  statLabel?: string | null
  ctaText?: string | null
  ctaLink?: string | null
}

type HomePageData = {
  heroTitle?: string | null
  heroSubtitle?: string | null
  heroImage?: {
    _id?: string | null
    _type?: string
    asset?: {_ref?: string; _type?: string; url?: string | null}
    url?: string | null
    alt?: string | null
  } | null
  badge?: string | null
  ctaText?: string | null
  ctaLink?: string | null
  benefitsSection?: {
    kicker?: string | null
    title?: string | null
    benefits?: Benefit[] | null
  } | null
  statsSection?: StatsSection | null
}

export async function generateMetadata(): Promise<Metadata> {
  const home = (await getHomePage()) as HomePageData | null
  return {
    title: home?.heroTitle || 'Inicio',
    description: home?.heroSubtitle || undefined,
  }
}

function splitHeroTitle(title: string): [string, string] {
  const words = title.split(' ')
  if (words.length < 2) return [title, '']
  const mid = Math.ceil(words.length / 2)
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
}

export default async function Home() {
  const home = (await getHomePage()) as HomePageData | null

  const imageUrl = home?.heroImage?.asset?._ref
    ? urlFor(home.heroImage).width(1600).quality(85).url()
    : null

  const heroParts = home?.heroTitle ? splitHeroTitle(home.heroTitle) : ['', '']

  return (
    <main className="flex-1 pt-[72px]">
      {/* HERO */}
      <section className="relative h-[85vh] flex items-center overflow-hidden px-[var(--container-gutter)]">
        {imageUrl ? (
          <div className="absolute inset-0 z-0">
            <Image
              src={imageUrl}
              alt={home?.heroImage?.alt || ''}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          </div>
        ) : (
          <div className="absolute inset-0 z-0 bg-surface-subtle" />
        )}
        <div className="relative z-10 w-full max-w-[var(--container-max)] mx-auto">
          {home?.badge && (
            <span
              className="inline-block bg-primary text-on-primary font-bold uppercase tracking-[var(--text-label-tracking)] mb-4"
              style={{padding: '0.25rem 0.75rem', fontSize: '0.75rem'}}
            >
              {home.badge}
            </span>
          )}
          <h1
            className="font-bold uppercase leading-tight mb-6 text-on-surface"
            style={{
              fontSize: 'var(--text-display-size)',
              letterSpacing: '-0.04em',
            }}
          >
            {heroParts[0]}
            {heroParts[1] && (
              <>
                <br />
                <span className="text-primary">{heroParts[1]}</span>
              </>
            )}
          </h1>
          {home?.heroSubtitle && (
            <p
              className="text-on-surface-variant max-w-md mb-8"
              style={{
                fontSize: 'var(--text-body-size)',
                lineHeight: 'var(--text-body-line-height)',
              }}
            >
              {home.heroSubtitle}
            </p>
          )}
          {home?.ctaText && home?.ctaLink && (
            <Link
              href={safeHref(home.ctaLink)}
              className="cyber-shadow cyber-shadow-press inline-block bg-primary text-on-primary font-bold uppercase tracking-[var(--text-label-tracking)] text-center transition-all w-full md:w-auto active:translate-x-1 active:translate-y-1 active:shadow-none"
              style={{padding: '1.25rem 2rem', fontSize: '0.875rem'}}
            >
              {home.ctaText}
            </Link>
          )}
        </div>
      </section>

      {/* BENEFITS */}
      {home?.benefitsSection?.benefits && home.benefitsSection.benefits.length > 0 && (
        <section className="px-[var(--container-gutter)] py-20 space-y-12 max-w-[var(--container-max)] mx-auto">
          <div className="space-y-4">
            <div className="w-12 h-1 border-t-4 border-primary" />
            <h2
              className="font-bold uppercase text-on-surface"
              style={{
                fontSize: 'var(--text-h1-size)',
                lineHeight: '1.2',
                letterSpacing: '-0.02em',
              }}
            >
              {home.benefitsSection.title}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {home.benefitsSection.benefits.map((benefit) => (
              <div
                key={benefit._key}
                className="border border-border-strong bg-surface-subtle p-6 group hover:border-primary transition-colors"
              >
                {benefit.icon && (
                  <Icon
                    name={benefit.icon}
                    fill
                    size={40}
                    className="text-primary mb-4"
                  />
                )}
                <h3
                  className="font-bold uppercase mb-2 text-on-surface"
                  style={{fontSize: '1.5rem', lineHeight: '1.3', letterSpacing: '-0.01em'}}
                >
                  {benefit.title}
                </h3>
                {benefit.description && (
                  <p
                    className="text-on-surface-variant"
                    style={{fontSize: '1rem', lineHeight: '1.6'}}
                  >
                    {benefit.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* STATS */}
      {home?.statsSection && (home.statsSection.title || home.statsSection.statNumber) && (
        <section className="bg-surface-container-low border-y border-border-strong px-[var(--container-gutter)] py-20">
          <div className="max-w-[var(--container-max)] mx-auto flex flex-col items-center text-center gap-8">
            <div className="space-y-2">
              {home.statsSection.title && (
                <h2
                  className="font-bold uppercase text-on-surface"
                  style={{
                    fontSize: 'var(--text-h1-size)',
                    lineHeight: '1.2',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {home.statsSection.title}
                </h2>
              )}
              {home.statsSection.subtitle && (
                <p
                  className="text-on-surface-variant max-w-md mx-auto"
                  style={{fontSize: '1rem'}}
                >
                  {home.statsSection.subtitle}
                </p>
              )}
            </div>
            {home.statsSection.statNumber && (
              <div className="w-full grid grid-cols-1 gap-4 py-8">
                <div className="p-8 bg-surface border-l-4 border-primary">
                  <div
                    className="text-primary leading-none font-bold"
                    style={{
                      fontSize: 'var(--text-display-size)',
                      letterSpacing: '-0.04em',
                    }}
                  >
                    {home.statsSection.statNumber}
                  </div>
                  {home.statsSection.statLabel && (
                    <div
                      className="uppercase tracking-[var(--text-label-tracking)] text-on-surface mt-2 font-semibold"
                      style={{fontSize: '0.75rem' }}
                    >
                      {home.statsSection.statLabel}
                    </div>
                  )}
                </div>
              </div>
            )}
            {home.statsSection.ctaText && home.statsSection.ctaLink && (
              <Link
                href={safeHref(home.statsSection.ctaLink)}
                className="group inline-flex items-center gap-2 uppercase tracking-[var(--text-label-tracking)] text-primary border-b border-primary pb-1 font-semibold"
                style={{fontSize: '0.75rem'}}
              >
                {home.statsSection.ctaText}
                <Icon
                  name="arrow_forward"
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            )}
          </div>
        </section>
      )}
    </main>
  )
}
