import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex-1 pt-[72px]">
      <section className="mx-auto max-w-[var(--container-max)] px-[var(--container-gutter)] py-20 text-center">
        <p
          className="mb-3 text-primary uppercase tracking-[var(--text-label-tracking)] font-semibold"
          style={{fontSize: '0.75rem'}}
        >
          404
        </p>
        <h1
          className="font-bold uppercase text-on-surface"
          style={{
            fontSize: 'var(--text-h1-size)',
            lineHeight: '1.2',
            letterSpacing: '-0.02em',
          }}
        >
          Página no encontrada
        </h1>
        <p
          className="mt-4 text-on-surface-variant"
          style={{fontSize: '1rem'}}
        >
          La página que buscás no existe o fue movida.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block bg-primary text-on-primary uppercase tracking-[var(--text-label-tracking)] font-bold transition-colors duration-[var(--duration-fast)] hover:bg-primary-container"
          style={{padding: '0.875rem 1.75rem', fontSize: '0.875rem'}}
        >
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}
