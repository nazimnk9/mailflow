'use client'

import { useEffect, useRef, useState, type ComponentType } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight,
  CheckCircle2,
  LifeBuoy,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from '@/components/solar-icons'
import { SectionAccent3DScene } from '@/components/marketing/three-scenes'

gsap.registerPlugin(ScrollTrigger)

export interface PlatformServiceItem {
  id: string
  category: string
  categoryLabel: string
  badge: string
  icon: ComponentType<{ size?: number }>
  color: string
  title: string
  description: string
  features: string[]
  metric: string
  link: string
  ctaText: string
}

export function Services3DScrollShowcase({
  services,
}: {
  services: PlatformServiceItem[]
}) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const activeService = services[activeIndex] ?? services[0]

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // Sticky left header + 3D stage entrance
      gsap.fromTo(
        '.services-sticky-panel',
        { x: -90, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 92%',
            end: 'top 55%',
            scrub: 0.75,
          },
        }
      )

      // One-by-one scroll-scrubbed alternating Left-to-Right & Right-to-Left cards
      const cards = gsap.utils.toArray<HTMLElement>('.service-scroll-card', root)
      cards.forEach((card, idx) => {
        const fromLeft = idx % 2 === 0
        gsap.fromTo(
          card,
          {
            x: fromLeft ? -140 : 140,
            y: 28,
            scale: 0.92,
            rotateY: fromLeft ? 10 : -10,
            transformPerspective: 1000,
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
              trigger: card,
              start: 'top 95%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        )

        // Sync active service card & sticky 3D panel as each card crosses center
        ScrollTrigger.create({
          trigger: card,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        })
      })

      // Bottom trust ribbon scroll-scrubbed alternating Left-to-Right & Right-to-Left
      const ribbonItems = gsap.utils.toArray<HTMLElement>(
        '.services-infrastructure-ribbon .ribbon-item',
        root
      )
      ribbonItems.forEach((item, idx) => {
        gsap.fromTo(
          item,
          {
            x: idx % 2 === 0 ? -70 : 70,
            y: 20,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.services-infrastructure-ribbon',
              start: 'top 94%',
              end: 'top 64%',
              scrub: 0.75,
            },
          }
        )
      })
    }, root)

    return () => ctx.revert()
  }, [services.length])

  return (
    <section
      ref={sectionRef}
      className="section-block services-showcase-section services-3d-scroll-section"
      id="platform-services"
    >
      <div className="services-scroll-layout">
        {/* Left Sticky 3D Stage & Active Service HUD */}
        <div className="services-sticky-panel">
          <div className="eyebrow">
            <Sparkles size={13} /> OUR SERVICES &amp; CAPABILITIES
          </div>
          <h2>Everything you need to send, automate, and scale.</h2>
          <p className="services-sticky-desc">
            Scroll through NanoMailer&apos;s core capabilities—from campaign studio and developer REST/SMTP APIs to
            verification and inbox placement.
          </p>

          <div className="services-3d-stage-card">
            <SectionAccent3DScene variant="cube" />

            <div className="services-3d-live-hud">
              <div className="services-hud-top">
                <span className="services-step-counter">
                  0{activeIndex + 1} / 0{services.length}
                </span>
                <span
                  className="services-active-badge"
                  style={{
                    backgroundColor: `${activeService.color}18`,
                    color: activeService.color,
                  }}
                >
                  {activeService.categoryLabel}
                </span>
              </div>
              <b className="services-hud-title">{activeService.title}</b>
              <small className="services-hud-metric">{activeService.metric}</small>

              <div className="services-progress-dots" aria-hidden="true">
                {services.map((s, idx) => (
                  <span
                    key={s.id}
                    className={`services-progress-dot ${idx === activeIndex ? 'is-active' : ''}`}
                    style={idx === activeIndex ? { backgroundColor: s.color } : undefined}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sequential One-by-One Scroll Cards (No Tabs) */}
        <div className="services-sequential-track">
          {services.map((service, idx) => {
            const IconComponent = service.icon
            const isActive = idx === activeIndex
            return (
              <article
                key={service.id}
                className={`service-showcase-card service-scroll-card ${isActive ? 'is-active' : ''}`}
                style={
                  isActive
                    ? { borderColor: `${service.color}70` }
                    : undefined
                }
              >
                <div className="service-card-header">
                  <div className="service-card-header-left">
                    <span className="service-order-num">0{idx + 1}</span>
                    <div
                      className="service-icon-wrapper"
                      style={{ backgroundColor: `${service.color}18`, color: service.color }}
                    >
                      <IconComponent size={22} />
                    </div>
                  </div>
                  <div className="service-badges">
                    <span className="service-badge-category">{service.categoryLabel}</span>
                    <span className="service-badge-sub">{service.badge}</span>
                  </div>
                </div>

                <div className="service-card-body">
                  <h3 className="service-card-title">{service.title}</h3>
                  <p className="service-card-desc">{service.description}</p>

                  <div className="service-features-list">
                    {service.features.map((feat, fIdx) => (
                      <div key={fIdx} className="service-feature-item">
                        <CheckCircle2
                          size={16}
                          className="feature-check-icon"
                          style={{ color: service.color }}
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="service-card-footer">
                  <div className="service-metric-chip">
                    <span>{service.metric}</span>
                  </div>
                  <Link href={service.link} className="service-action-link">
                    <span>{service.ctaText}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Enterprise Trust & Infrastructure Ribbon */}
      <div className="services-infrastructure-ribbon">
        <div className="ribbon-item">
          <div className="ribbon-icon ribbon-icon-amber">
            <Zap size={20} />
          </div>
          <div>
            <strong>99.99% Uptime SLA</strong>
            <p>Enterprise sending reliability</p>
          </div>
        </div>
        <div className="ribbon-item">
          <div className="ribbon-icon ribbon-icon-emerald">
            <ShieldCheck size={20} />
          </div>
          <div>
            <strong>Automated IP Warmup</strong>
            <p>Safeguards sender reputation</p>
          </div>
        </div>
        <div className="ribbon-item">
          <div className="ribbon-icon ribbon-icon-indigo">
            <Lock size={20} />
          </div>
          <div>
            <strong>GDPR &amp; ISO Compliant</strong>
            <p>Zero data leakage guarantee</p>
          </div>
        </div>
        <div className="ribbon-item">
          <div className="ribbon-icon ribbon-icon-sky">
            <LifeBuoy size={20} />
          </div>
          <div>
            <strong>24/7 Deliverability Postmasters</strong>
            <p>Dedicated engineer support</p>
          </div>
        </div>
      </div>
    </section>
  )
}
