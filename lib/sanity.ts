import {cache} from 'react'
import {createClient, defineQuery} from 'next-sanity'
import {defineLive} from 'next-sanity/live'
import {createImageUrlBuilder, type SanityImageSource} from '@sanity/image-url'
import {homeTags, pageTags, productTags, siteTags} from './cache'

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'i7svrtm7'
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-02-01'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
  stega: {studioUrl: '/studio'},
})

const {sanityFetch, SanityLive} = defineLive({
  client: client.withConfig({apiVersion}),
  serverToken: process.env.SANITY_API_READ_TOKEN,
  browserToken: process.env.SANITY_API_READ_TOKEN,
})

export {SanityLive, sanityFetch}

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_id == "siteSettings"][0]{
    title,
    "logo": logo{
      ...,
      "url": asset->url
    },
    description,
    socialLinks[]{platform, url}
  }
`)

export const NAVIGATION_QUERY = defineQuery(`
  *[_id == "navigation"][0]{
    headerLinks[]{label, href},
    footerLinks[]{label, href},
    footerText
  }
`)

export const HOME_PAGE_QUERY = defineQuery(`
  *[_id == "homePage"][0]{
    heroTitle,
    heroSubtitle,
    badge,
    heroImage{
      ...,
      "url": asset->url
    },
    ctaText,
    ctaLink,
    secondaryCtaText,
    secondaryCtaLink,
    benefitsSection{
      kicker,
      title,
      benefits[]{
        _key,
        icon,
        title,
        description
      }
    },
    statsSection{
      title,
      subtitle,
      statNumber,
      statLabel,
      ctaText,
      ctaLink
    }
  }
`)

export const PAGE_BY_SLUG_QUERY = defineQuery(`
  *[_type == "page" && slug.current == $slug][0]{
    title,
    "slug": slug.current,
    content[]{
      ...,
      _type == "image" => {
        ...,
        "url": asset->url
      }
    },
    metaTitle,
    metaDescription,
    ogImage{
      ...,
      "url": asset->url
    }
  }
`)

export const PRODUCTS_QUERY = defineQuery(`
  *[_type == "product"] | order(coalesce(price, 999999) asc, _createdAt desc){
    _id,
    name,
    "slug": slug.current,
    description,
    tier,
    price,
    billingPeriod,
    stock,
    featured,
    popularLabel,
    muted,
    features,
    image{
      ...,
      "url": asset->url
    }
  }
`)

export const PAGE_SLUGS_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current)][].slug.current
`)

export const ACTIVE_THEME_QUERY = defineQuery(`
  *[_id == "siteSettings"][0]{
    "activeVertical": activeVertical->{
      _id,
      label,
      industry,
      "theme": theme->{
        _id,
        name,
        "styleKey": styleKey.current,
        colors,
        typography,
        layout,
        shape,
        motion
      },
      defaultCopy
    },
    "fallbackTheme": fallbackTheme->{
      _id,
      name,
      "styleKey": styleKey.current,
      colors,
      typography,
      layout,
      shape,
      motion
    }
  }
`)

const imageBuilder = createImageUrlBuilder({projectId, dataset})

export function urlFor(
  source: SanityImageSource | (Record<string, unknown> & {_id?: string | null}),
) {
  return imageBuilder.image(source as unknown as SanityImageSource)
}

export const getSiteSettings = cache(async () => {
  const {data} = await sanityFetch({
    query: SITE_SETTINGS_QUERY,
    perspective: 'published',
    stega: false,
    tags: siteTags(),
  })
  return data
})

export const getNavigation = cache(async () => {
  const {data} = await sanityFetch({
    query: NAVIGATION_QUERY,
    perspective: 'published',
    stega: false,
    tags: siteTags(),
  })
  return data
})

export const getActiveThemeResult = cache(async () => {
  const {data} = await sanityFetch({
    query: ACTIVE_THEME_QUERY,
    perspective: 'published',
    stega: false,
    tags: siteTags(),
  })
  return data
})

export const getHomePage = cache(async () => {
  const {data} = await sanityFetch({
    query: HOME_PAGE_QUERY,
    perspective: 'published',
    stega: false,
    tags: homeTags(),
  })
  return data
})

export const getPageBySlug = cache(async (slug: string) => {
  const {data} = await sanityFetch({
    query: PAGE_BY_SLUG_QUERY,
    params: {slug},
    perspective: 'published',
    stega: false,
    tags: pageTags(slug),
  })
  return data
})

export const getProducts = cache(async () => {
  const {data} = await sanityFetch({
    query: PRODUCTS_QUERY,
    perspective: 'published',
    stega: false,
    tags: productTags(),
  })
  return data
})

export async function getPageSlugs(): Promise<string[]> {
  const {data} = await sanityFetch({
    query: PAGE_SLUGS_QUERY,
    perspective: 'published',
    stega: false,
    tags: ['page'],
  })
  return (data as string[] | null) || []
}
