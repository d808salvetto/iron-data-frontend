'use client'

import {useEffect, useState} from 'react'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import Icon from './Icon'
import {safeHref} from '@/lib/safe-href'

type HeaderLink = {label?: string | null; href?: string | null}

type MobileMenuProps = {
  links: HeaderLink[]
  brand: string
  ctaText: string
  ctaLink: string
}

export default function MobileMenu({links, brand, ctaText, ctaLink}: MobileMenuProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        aria-label="Abrir menú"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="text-on-surface p-2 active:scale-95 transition-transform md:hidden"
      >
        <Icon name="menu" size={28} />
      </button>
      <nav
        aria-hidden={!open}
        className={`fixed inset-0 bg-surface z-[60] flex flex-col p-8 transform transition-transform duration-300 ease-in-out md:hidden ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center mb-12">
          <span
            className="font-bold uppercase tracking-[var(--text-label-tracking)] text-primary"
            style={{fontSize: '1.25rem'}}
          >
            {brand}
          </span>
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
            className="text-on-surface p-2"
          >
            <Icon name="close" size={28} />
          </button>
        </div>
        <div className="flex flex-col gap-8">
          {links.map((link, i) =>
            link.href && link.label ? (
              <Link
                key={`${link.href}-${i}`}
                href={safeHref(link.href)}
                className={`font-bold uppercase tracking-[var(--text-label-tracking)] ${
                  pathname === safeHref(link.href) ? 'text-primary' : 'text-on-surface'
                }`}
                style={{fontSize: '1.5rem'}}
              >
                {link.label}
              </Link>
            ) : null,
          )}
        </div>
        <div className="mt-auto">
          <Link
            href={ctaLink}
            className="block w-full bg-primary text-on-primary uppercase font-bold tracking-[var(--text-label-tracking)] text-center py-4 active:scale-95 transition-transform"
            style={{fontSize: '0.875rem'}}
          >
            {ctaText}
          </Link>
        </div>
      </nav>
    </>
  )
}
