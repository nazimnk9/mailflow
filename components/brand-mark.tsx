'use client'

import { useTheme } from '@/components/providers/theme-provider'

type BrandMarkProps = {
  compact?: boolean
  productLabel?: string
  className?: string
  variant?: 'default' | 'dark'
}

const logoSource = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logo-light-ieqrJhs3NRVKkesdr16EMNNzTBpCfD.png'
const darkLogoSource = '/brand/logo-dark.png'

export function BrandMark({ compact = false, productLabel = 'Email Cloud', className = '', variant = 'default' }: BrandMarkProps) {
  const { resolvedTheme, mounted } = useTheme()
  const useDarkLogo = variant === 'dark' || (mounted && resolvedTheme === 'dark')
  const src = useDarkLogo ? darkLogoSource : logoSource
  return (
    <a className={`brand-lockup ${compact ? 'brand-lockup-compact' : ''} ${className}`} href="/" aria-label="MetroVPS Email Cloud home">
      <img src={src} alt="MetroVPS" />
      {!compact && <span className="brand-product-label">{productLabel}</span>}
    </a>
  )
}
