'use client'

import dynamic from 'next/dynamic'

export const HeroOrbital3DScene = dynamic(
  () =>
    import('@/components/marketing/three-scenes').then(
      (mod) => mod.HeroOrbital3DScene
    ),
  { ssr: false }
)

export const SectionAccent3DScene = dynamic(
  () =>
    import('@/components/marketing/three-scenes').then(
      (mod) => mod.SectionAccent3DScene
    ),
  { ssr: false }
)

export const LazyPublic3DBackground = dynamic(
  () =>
    import('@/components/marketing/public-3d-background').then(
      (mod) => mod.Public3DBackground
    ),
  { ssr: false }
)
