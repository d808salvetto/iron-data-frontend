import Link from 'next/link'
import type {Metadata} from 'next'
import {getProducts} from '@/lib/sanity'
import Icon from '@/components/Icon'

type Product = {
  _id: string
  name?: string | null
  slug?: string | null
  description?: string | null
  tier?: string | null
  price?: number | null
  billingPeriod?: string | null
  features?: (string | null)[] | null
  featured?: boolean | null
  popularLabel?: string | null
  muted?: boolean | null
}

export const metadata: Metadata = {
  title: 'Planes',
  description: 'Todos los planes disponibles',
}

export default async function Catalogo() {
  const products = ((await getProducts()) as Product[] | null) || []

  return (
    <main className="flex-1 pt-[72px]">
      <section className="max-w-[var(--container-max)] mx-auto px-[var(--container-gutter)] py-20">
        <div className="mb-12">
          <p
            className="mb-3 text-primary uppercase tracking-[var(--text-label-tracking)] font-semibold"
            style={{fontSize: '0.75rem'}}
          >
            Pricing
          </p>
          <h2
            className="font-bold uppercase text-on-surface mb-4"
            style={{
              fontSize: 'var(--text-h1-size)',
              lineHeight: '1.2',
              letterSpacing: '-0.02em',
            }}
          >
            ELEGÍ TU FORJA
          </h2>
          <p
            className="text-on-surface-variant max-w-2xl"
            style={{fontSize: '1rem'}}
          >
            Select the tier that aligns with your evolution.
          </p>
        </div>

        {products.length === 0 ? (
          <p className="text-on-surface-variant">No hay planes cargados todavía.</p>
        ) : (
          <div className="flex flex-col gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const href = product.slug ? `/catalogo/${product.slug}` : '#'
              const isFeatured = product.featured === true
              const isMuted = product.muted === true
              const popularLabel = product.popularLabel || 'MOST POPULAR'

              const cardClasses = isFeatured
                ? 'bg-primary-container p-8 flex flex-col relative scale-[1.02] z-10 cyber-shadow'
                : isMuted
                  ? 'border border-border-strong bg-surface-subtle p-8 flex flex-col opacity-80'
                  : 'border border-border-strong bg-surface-subtle p-8 flex flex-col'

              const labelColor = isFeatured ? 'text-on-primary-container' : 'text-on-surface-variant'
              const titleColor = isFeatured ? 'text-on-primary-container' : 'text-on-surface'
              const priceColor = isFeatured ? 'text-on-primary-container' : 'text-primary'
              const billingColor = isFeatured ? 'text-on-primary-container/70' : 'text-on-surface-variant'
              const featureColor = isFeatured ? 'text-on-primary-container' : 'text-on-surface-variant'
              const featureIconColor = isFeatured ? 'text-on-primary-container' : 'text-primary'

              return (
                <div key={product._id} className={cardClasses}>
                  {isFeatured && (
                    <div className="absolute -top-3 right-6 bg-surface text-primary px-3 py-1 font-bold uppercase tracking-[var(--text-label-tracking)] border border-primary" style={{fontSize: '0.625rem'}}>
                      {popularLabel}
                    </div>
                  )}
                  {product.tier && (
                    <span
                      className={`uppercase tracking-[var(--text-label-tracking)] mb-2 font-semibold ${labelColor}`}
                      style={{fontSize: '0.75rem'}}
                    >
                      {product.tier}
                    </span>
                  )}
                  <h3
                    className={`font-bold uppercase mb-4 ${titleColor}`}
                    style={{fontSize: '1.5rem', lineHeight: '1.3', letterSpacing: '-0.01em'}}
                  >
                    {product.name}
                  </h3>
                  <div className="flex items-baseline mb-6">
                    <span
                      className={`font-bold ${priceColor}`}
                      style={{
                        fontSize: 'var(--text-h1-size)',
                        lineHeight: '1.2',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      ${typeof product.price === 'number' ? product.price.toLocaleString('es-AR') : '—'}
                    </span>
                    {product.billingPeriod && (
                      <span
                        className={`ml-2 ${billingColor}`}
                        style={{fontSize: '1rem'}}
                      >
                        {product.billingPeriod}
                      </span>
                    )}
                  </div>
                  {product.features && product.features.length > 0 && (
                    <ul className="space-y-4 mb-8" style={{fontSize: '1rem'}}>
                      {product.features.map((feature, i) =>
                        feature ? (
                          <li
                            key={i}
                            className={`flex items-center gap-3 ${featureColor} ${isFeatured ? 'font-bold' : ''}`}
                          >
                            <Icon name="check" size={16} className={featureIconColor} />
                            <span>{feature}</span>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  )}
                  {product.description && !product.features?.length && (
                    <p
                      className={`${featureColor} mb-6`}
                      style={{fontSize: '0.875rem', lineHeight: '1.5'}}
                    >
                      {product.description}
                    </p>
                  )}
                  <Link
                    href={href}
                    className={
                      isFeatured
                        ? 'w-full block text-center bg-surface text-primary py-4 font-bold uppercase tracking-[var(--text-label-tracking)] cyber-shadow cyber-shadow-press active:translate-x-1 active:translate-y-1 active:shadow-none transition-all'
                        : 'w-full block text-center border-2 border-border-strong bg-surface text-on-surface py-4 font-bold uppercase tracking-[var(--text-label-tracking)] hover:border-primary hover:text-primary transition-colors'
                    }
                    style={{fontSize: '0.75rem'}}
                  >
                    SELECT PLAN
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
