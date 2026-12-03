'use client'

import Link from 'next/link'

type BrandMarkProps = {
  compact?: boolean
  productLabel?: string
  className?: string
  variant?: 'default' | 'dark'
}

const logoSource = '/brand/logo-light.svg'
const darkLogoSource = '/brand/logo-dark.svg'

export function BrandMark({
  compact = false,
  productLabel = 'Email Cloud',
  className = '',
  variant = 'default',
}: BrandMarkProps) {
  return (
    <Link
      className={`brand-lockup ${compact ? 'brand-lockup-compact' : ''} ${className}`}
      href="/"
      aria-label="NanoMailer Email Cloud home"
    >
      {variant === 'dark' ? (
        <img src={darkLogoSource} alt="NanoMailer" />
      ) : (
        <>
          <img src={logoSource} alt="NanoMailer" className="brand-logo-light" />
          <img src={darkLogoSource} alt="NanoMailer" className="brand-logo-dark" />
        </>
      )}
      {!compact && <span className="brand-product-label">{productLabel}</span>}
    </Link>
  )
}
