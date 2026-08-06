import Image from 'next/image'
import {PortableText, type PortableTextComponents} from '@portabletext/react'
import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getPageBySlug, getPageSlugs, urlFor} from '@/lib/sanity'
import {isExternalHref, safeHref} from '@/lib/safe-href'

type ImageBlock = {
  _key?: string
  _type: 'image'
  url?: string | null
  alt?: string | null
  caption?: string | null
}

type PageData = {
  title?: string | null
  slug?: string | null
  content?: unknown[]
  metaTitle?: string | null
  metaDescription?: string | null
  ogImage?: {url?: string | null} | null
}

const portableTextComponents: PortableTextComponents = {
  types: {
    image: ({value}) => {
      const image = value as ImageBlock
      if (!image.url) return null
      const src = urlFor(image as unknown as Parameters<typeof urlFor>[0])
        .width(1200)
        .url()
      return (
        <figure className="my-12">
          <Image
            src={src}
            alt={image.alt || ''}
            width={1200}
            height={800}
            className="border border-border-subtle w-full h-auto"
          />
          {image.caption && (
            <figcaption
              className="mt-3 text-center text-on-surface-variant uppercase tracking-[var(--text-label-tracking)]"
              style={{fontSize: '0.75rem'}}
            >
              {image.caption}
            </figcaption>
          )}
        </figure>
      )
    },
  },
  block: {
    h1: ({children}) => (
      <h1
        className="font-bold uppercase text-on-surface mt-12 mb-6"
        style={{
          fontSize: 'var(--text-h1-size)',
          lineHeight: '1.1',
          letterSpacing: '-0.02em',
        }}
      >
        {children}
      </h1>
    ),
    h2: ({children}) => (
      <h2
        className="font-bold uppercase text-on-surface mt-12 mb-4"
        style={{
          fontSize: 'var(--text-h2-size)',
          lineHeight: '1.2',
          letterSpacing: '-0.01em',
        }}
      >
        {children}
      </h2>
    ),
    h3: ({children}) => (
      <h3
        className="font-semibold text-on-surface mt-8 mb-3"
        style={{
          fontSize: 'var(--text-h3-size)',
          lineHeight: '1.3',
        }}
      >
        {children}
      </h3>
    ),
    normal: ({children}) => (
      <p
        className="text-on-surface-variant my-4"
        style={{
          fontSize: 'var(--text-body-size)',
          lineHeight: 'var(--text-body-line-height)',
        }}
      >
        {children}
      </p>
    ),
  },
  marks: {
    strong: ({children}) => (
      <strong className="font-semibold text-on-surface">{children}</strong>
    ),
    em: ({children}) => <em className="italic">{children}</em>,
    link: ({value, children}) => {
      const rawHref = (value as {href?: string} | undefined)?.href
      const href = safeHref(rawHref)
      const external = isExternalHref(href)
      return (
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="text-primary underline-offset-4 hover:underline"
        >
          {children}
        </a>
      )
    },
  },
  list: {
    bullet: ({children}) => (
      <ul
        className="my-6 ml-6 list-disc text-on-surface-variant"
        style={{
          fontSize: 'var(--text-body-size)',
          lineHeight: 'var(--text-body-line-height)',
        }}
      >
        {children}
      </ul>
    ),
    number: ({children}) => (
      <ol
        className="my-6 ml-6 list-decimal text-on-surface-variant"
        style={{
          fontSize: 'var(--text-body-size)',
          lineHeight: 'var(--text-body-line-height)',
        }}
      >
        {children}
      </ol>
    ),
  },
}

export async function generateStaticParams() {
  const slugs = await getPageSlugs()
  return slugs.map((slug) => ({slug}))
}

export async function generateMetadata(props: PageProps<'/[slug]'>): Promise<Metadata> {
  const {slug} = await props.params
  const page = (await getPageBySlug(slug)) as PageData | null
  return {
    title: page?.metaTitle || page?.title || undefined,
    description: page?.metaDescription || undefined,
  }
}

export default async function DynamicPage(props: PageProps<'/[slug]'>) {
  const {slug} = await props.params
  const page = (await getPageBySlug(slug)) as PageData | null

  if (!page) notFound()

  return (
    <main className="flex-1 pt-[72px]">
      <article className="mx-auto max-w-3xl px-[var(--container-gutter)] py-20">
        {page.title && (
          <header className="mb-12 border-b border-border-subtle pb-8">
            <p
              className="mb-3 text-primary uppercase tracking-[var(--text-label-tracking)]"
              style={{fontSize: '0.75rem'}}
            >
              {page.slug}
            </p>
            <h1
              className="font-bold uppercase text-on-surface"
              style={{
                fontSize: 'var(--text-display-size)',
                lineHeight: '1.1',
                letterSpacing: '-0.04em',
              }}
            >
              {page.title}
            </h1>
          </header>
        )}
        {page.content && page.content.length > 0 ? (
          <PortableText value={page.content} components={portableTextComponents} />
        ) : null}
      </article>
    </main>
  )
}
