'use client'

import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useMarketingGsapScroll(
  containerRef: RefObject<HTMLElement | null>,
  key: string
) {
  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // 1. Top reading / scroll progress bar
      const progressEl = root.querySelector<HTMLElement>('[data-gsap="scroll-progress"]')
      if (progressEl) {
        gsap.to(progressEl, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.15,
          },
        })
      }

      // 2. Hero Left -> Right directional split entrance
      const heroCopyItems = root.querySelectorAll<HTMLElement>(
        '.hero-copy [data-gsap="hero"], .secondary-copy [data-gsap="hero"]'
      )
      if (heroCopyItems.length > 0) {
        gsap.from(heroCopyItems, {
          x: -68,
          y: 12,
          opacity: 0,
          rotateY: 6,
          transformPerspective: 900,
          duration: 0.85,
          stagger: 0.085,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        })
      }

      const heroRightEl = root.querySelector<HTMLElement>(
        '.hero-3d-showcase[data-gsap="hero"], .secondary-3d-preview[data-gsap="hero"]'
      )
      if (heroRightEl) {
        gsap.from(heroRightEl, {
          x: 80,
          y: 16,
          scale: 0.94,
          opacity: 0,
          rotateY: -8,
          transformPerspective: 1000,
          duration: 0.95,
          delay: 0.12,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        })
      }

      // 3. Top & Bottom directional headings on every scroll section
      const scrollSections = root.querySelectorAll<HTMLElement>(
        '[data-gsap="reveal"], .secondary-how, .secondary-cta, .marketing-footer'
      )
      scrollSections.forEach((section) => {
        const topBadges = section.querySelectorAll<HTMLElement>('.eyebrow, .eyebrow-pill')
        if (topBadges.length > 0) {
          gsap.from(topBadges, {
            y: -32,
            opacity: 0,
            scale: 0.94,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 87%',
              toggleActions: 'play none none reverse',
            },
          })
        }

        const bottomHeadings = section.querySelectorAll<HTMLElement>(
          'h2, .section-heading p, .secondary-cta h2'
        )
        if (bottomHeadings.length > 0) {
          gsap.from(bottomHeadings, {
            y: 44,
            opacity: 0,
            rotateX: 10,
            transformPerspective: 900,
            duration: 0.82,
            stagger: 0.08,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          })
        }
      })

      // 4. Left-side & Right-side opposing slide-in for two-column sections
      const twoColContainers = root.querySelectorAll<HTMLElement>(
        '.split-feature, .faq-section, .integration-strip'
      )
      twoColContainers.forEach((container) => {
        const children = Array.from(container.children).filter(
          (el): el is HTMLElement => el instanceof HTMLElement
        )
        if (children.length < 2) return

        gsap.from(children[0], {
          x: -78,
          y: 16,
          opacity: 0,
          rotateZ: -0.7,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: container,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from(children[1], {
          x: 78,
          y: 16,
          opacity: 0,
          rotateZ: 0.7,
          duration: 0.85,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: container,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      // 5. Multi-directional (Left / Top / Bottom / Right) staggered card grids
      const groups = root.querySelectorAll<HTMLElement>('[data-gsap="stagger-group"]')
      groups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-gsap="stagger-item"]')
        if (items.length === 0) return

        gsap.from(items, {
          x: (i) => (i % 4 === 0 ? -56 : i % 4 === 3 ? 56 : 0),
          y: (i) => (i % 4 === 1 ? -40 : i % 4 === 2 ? 48 : 22),
          opacity: 0,
          scale: 0.92,
          rotateZ: (i) => (i % 2 === 0 ? -1.3 : 1.3),
          duration: 0.76,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      // 6. CTA & Footer bottom-up smooth reveal
      const bottomBlocks = root.querySelectorAll<HTMLElement>(
        '.final-cta, .secondary-cta, .footer-main > div'
      )
      bottomBlocks.forEach((block, idx) => {
        gsap.from(block, {
          y: 44,
          opacity: 0,
          scale: 0.97,
          duration: 0.75,
          delay: (idx % 4) * 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: block,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      // 7. Trust section: 3D center-fan unfold + letter-spacing & protocol scrub
      const trustSection = root.querySelector<HTMLElement>('.trust-section')
      if (trustSection) {
        const trustEyebrow = trustSection.querySelector<HTMLElement>('.trust-eyebrow')
        if (trustEyebrow) {
          gsap.fromTo(
            trustEyebrow,
            { letterSpacing: '0.26em', y: -16, opacity: 0 },
            {
              letterSpacing: '0.12em',
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: trustSection,
                start: 'top 92%',
                end: 'top 64%',
                scrub: 0.7,
              },
            }
          )
        }

        const brandPills = gsap.utils.toArray<HTMLElement>('.trust-brand-pill', trustSection)
        brandPills.forEach((pill, i) => {
          const offset = i - (brandPills.length - 1) / 2
          gsap.fromTo(
            pill,
            {
              x: offset * -55,
              y: Math.abs(offset) * 18 + 20,
              scale: 0.82,
              rotateY: offset * 16,
              transformPerspective: 900,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              rotateY: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: trustSection,
                start: 'top 90%',
                end: 'top 54%',
                scrub: 0.75,
              },
            }
          )
        })

        const protoBadges = gsap.utils.toArray<HTMLElement>('.trust-protocol-row span', trustSection)
        protoBadges.forEach((badge, i) => {
          gsap.fromTo(
            badge,
            { y: i % 2 === 0 ? 22 : -22, opacity: 0, scale: 0.9 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: trustSection,
                start: 'top 84%',
                end: 'top 50%',
                scrub: 0.7,
              },
            }
          )
        })
      }

      // 8. Pricing section: 3D console unfold + symmetrical podium reveal
      const pricingSection = root.querySelector<HTMLElement>('#pricing')
      if (pricingSection) {
        const calcCard = pricingSection.querySelector<HTMLElement>('.pricing-calculator-card')
        if (calcCard) {
          gsap.fromTo(
            calcCard,
            {
              y: 54,
              scale: 0.92,
              rotateX: 18,
              transformPerspective: 1100,
              opacity: 0,
            },
            {
              y: 0,
              scale: 1,
              rotateX: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: calcCard,
                start: 'top 92%',
                end: 'top 58%',
                scrub: 0.75,
              },
            }
          )
        }

        const priceCards = gsap.utils.toArray<HTMLElement>('.pricing-grid .price-card', pricingSection)
        priceCards.forEach((card, idx) => {
          const isLeft = idx === 0
          const isCenter = idx === 1
          gsap.fromTo(
            card,
            {
              x: isCenter ? 0 : isLeft ? -110 : 110,
              y: isCenter ? 76 : 44,
              scale: isCenter ? 0.84 : 0.9,
              rotateY: isCenter ? 0 : isLeft ? 16 : -16,
              rotateX: isCenter ? 12 : 0,
              transformPerspective: 1000,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              rotateY: 0,
              rotateX: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '.pricing-grid',
                start: 'top 92%',
                end: 'top 52%',
                scrub: 0.8,
              },
            }
          )
        })
      }

      // 9. Scrubbed 3D depth parallax on 3D stages & floating cards
      const parallaxEls = root.querySelectorAll<HTMLElement>(
        '[data-gsap="parallax"], .hero-3d-stage, .secondary-3d-preview'
      )
      parallaxEls.forEach((el) => {
        gsap.to(el, {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        })
      })
    }, root)

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)

    return () => {
      window.clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [containerRef, key])
}
