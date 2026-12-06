'use client'

import { usePathname } from 'next/navigation'
import { AnimatedScrollbar } from '@/components/ui/animated-scrollbar'
import { LiquidButtonEnhancer } from '@/components/ui/liquid-button'
import { LazyPublic3DBackground } from '@/components/marketing/lazy-3d'

export function AppEnhancers() {
  const pathname = usePathname()
  const isDashboard =
    pathname?.startsWith('/app') || pathname?.startsWith('/dashboard')

  return (
    <>
      <AnimatedScrollbar />
      {!isDashboard && <LazyPublic3DBackground />}
      <LiquidButtonEnhancer />
    </>
  )
}
