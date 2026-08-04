export const CACHE_TAGS = {
  site: 'site',
  siteSettings: 'siteSettings',
  navigation: 'navigation',
  theme: 'theme',
  vertical: 'vertical',
  home: 'home',
  homePage: 'homePage',
  page: 'page',
  product: 'product',
} as const

export const PAGE_TAG = (slug: string) => `page:${slug}`
export const PRODUCT_TAG = (slug: string) => `product:${slug}`

export function siteTags() {
  return [
    CACHE_TAGS.site,
    CACHE_TAGS.siteSettings,
    CACHE_TAGS.navigation,
    CACHE_TAGS.theme,
    CACHE_TAGS.vertical,
  ]
}

export function homeTags() {
  return [CACHE_TAGS.home, CACHE_TAGS.homePage]
}

export function pageTags(slug: string) {
  return [CACHE_TAGS.page, PAGE_TAG(slug)]
}

export function productTags(slug?: string) {
  return slug ? [CACHE_TAGS.product, PRODUCT_TAG(slug)] : [CACHE_TAGS.product]
}
