import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { QueryProvider } from '@/components/providers/query-provider'
import { ThemeProvider } from '@/components/providers/theme-provider'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://metrovps.com'),
  title: { default: 'MetroVPS | Email marketing and infrastructure', template: '%s' },
  description: 'Bring email marketing, customer automation, transactional delivery, and developer infrastructure together in one MetroVPS workspace.',
  applicationName: 'MetroVPS',
  generator: 'Next.js',
  icons: { icon: '/icon.svg', apple: '/apple-icon.png' },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'MetroVPS',
    title: 'MetroVPS | Email marketing and infrastructure',
    description: 'Bring email marketing, customer automation, transactional delivery, and developer infrastructure together in one MetroVPS workspace.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MetroVPS | Email marketing and infrastructure',
    description: 'Bring email marketing, customer automation, transactional delivery, and developer infrastructure together in one MetroVPS workspace.',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f9fc' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1120' },
  ],
  width: 'device-width',
  initialScale: 1,
}

const themeInitScript = `
(function() {
  try {
    var key = 'metrovps-theme';
    var saved = localStorage.getItem(key);
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = (saved === 'dark' || (saved === 'system' && prefersDark)) ? 'dark' : 'light';
    var root = document.documentElement;
    if (resolved === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider>
          <QueryProvider>
            {children}
          </QueryProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
