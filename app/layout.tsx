import type {Metadata} from 'next'
import {Geist, Geist_Mono} from 'next/font/google'
import {draftMode} from 'next/headers'
import {VisualEditing} from 'next-sanity/visual-editing'
import {SanityLive, getActiveThemeResult, getSiteSettings} from '@/lib/sanity'
import {buildThemeCss, getActiveTheme} from '@/lib/theme/theme'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSiteSettings()) as
    | {title?: string | null; description?: string | null}
    | null
  return {
    title: settings?.title || 'IRON & DATA',
    description: settings?.description || undefined,
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const {isEnabled: isDraftMode} = await draftMode()
  const theme = getActiveTheme(await getActiveThemeResult())
  const themeCss = buildThemeCss(theme)

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
        {themeCss ? <style dangerouslySetInnerHTML={{__html: themeCss}} /> : null}
      </head>
      <body className="min-h-full flex flex-col bg-background">
        <Header />
        {children}
        <Footer />
        <SanityLive />
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  )
}
