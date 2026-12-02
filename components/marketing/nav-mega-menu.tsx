'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import * as THREE from 'three'
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  FileCode,
  FileText,
  HelpCircle,
  Layers3,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  Zap,
} from '@/components/solar-icons'

const PRODUCT_ITEMS = [
  {
    title: 'Email marketing',
    href: '/email-marketing',
    description: 'Campaigns, audiences & segmentation',
    color: '#2563eb',
    Icon: Mail,
  },
  {
    title: 'Transactional email',
    href: '/transactional-email',
    description: 'Sub-20ms OTPs, alerts & receipts',
    color: '#0ea5e9',
    Icon: Zap,
  },
  {
    title: 'Email API',
    href: '/email-api',
    description: 'RESTful endpoints & scoped keys',
    color: '#6366f1',
    Icon: Code2,
  },
  {
    title: 'SMTP service',
    href: '/smtp-service',
    description: 'Encrypted TLS :587 relay cluster',
    color: '#8b5cf6',
    Icon: Send,
  },
  {
    title: 'Deliverability',
    href: '/email-deliverability',
    description: 'SPF, DKIM, DMARC & bounce guard',
    color: '#10b981',
    Icon: ShieldCheck,
  },
]

const RESOURCE_ITEMS = [
  {
    title: 'Documentation',
    href: '/documentation',
    description: 'API endpoints, payloads & SDK guides',
    color: '#0284c7',
    Icon: FileCode,
  },
  {
    title: 'Integrations',
    href: '/integrations',
    description: 'Connect apps, SMTP clients & webhooks',
    color: '#6366f1',
    Icon: Layers3,
  },
  {
    title: 'Email templates',
    href: '/email-templates',
    description: 'Reusable HTML & variable layouts',
    color: '#0ea5e9',
    Icon: FileText,
  },
  {
    title: 'Help center',
    href: '/faq',
    description: 'Answers on DNS, sending & plans',
    color: '#10b981',
    Icon: HelpCircle,
  },
]

function NavDropdown3DOrb({ kind }: { kind: 'products' | 'resources' }) {
  const mountRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    const w = 130
    const h = 110
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 30)
    camera.position.set(0, 0, 3.6)

    const isDark = document.documentElement.classList.contains('dark')
    const ambient = new THREE.AmbientLight(isDark ? 0x93c5fd : 0xe0f2fe, 1.3)
    const point = new THREE.PointLight(0x38bdf8, 4, 12)
    point.position.set(2, 2, 3)
    scene.add(ambient, point)

    const geo =
      kind === 'products'
        ? new THREE.IcosahedronGeometry(0.95, 1)
        : new THREE.OctahedronGeometry(0.95, 1)
    const mat = new THREE.MeshPhysicalMaterial({
      color: kind === 'products' ? 0x0ea5e9 : 0x6366f1,
      emissive: kind === 'products' ? 0x0284c7 : 0x4338ca,
      emissiveIntensity: 0.4,
      roughness: 0.18,
      metalness: 0.2,
      flatShading: true,
    })
    const mesh = new THREE.Mesh(geo, mat)
    scene.add(mesh)

    const ringGeo = new THREE.TorusGeometry(1.32, 0.024, 12, 64)
    const ringMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x7dd3fc : 0x0284c7,
      transparent: true,
      opacity: 0.65,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.set(1.1, 0.35, 0)
    scene.add(ring)

    let raf = 0
    const clock = new THREE.Clock()
    const tick = () => {
      raf = window.requestAnimationFrame(tick)
      const t = clock.getElapsedTime()
      mesh.rotation.y = t * 0.85
      mesh.rotation.x = Math.sin(t * 0.6) * 0.25
      ring.rotation.z = t * 0.7
      renderer?.render(scene, camera)
    }
    tick()

    return () => {
      window.cancelAnimationFrame(raf)
      geo.dispose()
      mat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      renderer?.dispose()
    }
  }, [kind])

  return <div ref={mountRef} className="nav-mega-3d-orb" aria-hidden="true" />
}

export function NavMegaMenu({
  kind,
  onMouseEnter,
  onSelect,
}: {
  kind: 'products' | 'resources'
  onMouseEnter: () => void
  onSelect: () => void
}) {
  const menuRef = useRef<HTMLDivElement | null>(null)
  const items = kind === 'products' ? PRODUCT_ITEMS : RESOURCE_ITEMS

  useEffect(() => {
    const el = menuRef.current
    if (!el) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -12, scale: 0.96, opacity: 0, rotateX: -6, transformPerspective: 900 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          rotateX: 0,
          duration: 0.26,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      )
      gsap.fromTo(
        '.nav-mega-item',
        { x: -12, y: 8, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.26,
          stagger: 0.035,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      )
      gsap.fromTo(
        '.nav-mega-spotlight',
        { x: 16, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.3,
          delay: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      )
    }, el)

    return () => ctx.revert()
  }, [kind])

  return (
    <div
      ref={menuRef}
      className={`nav-dropdown nav-mega-menu ${kind === 'products' ? 'nav-mega-products' : 'nav-mega-resources'}`}
      onMouseEnter={onMouseEnter}
    >
      <div className="nav-mega-grid">
        <div className="nav-mega-list">
          <div className="nav-mega-heading">
            {kind === 'products' ? 'EMAIL CLOUD CAPABILITIES' : 'DEVELOPER & LEARNING RESOURCES'}
          </div>
          <div className="nav-mega-items-grid">
            {items.map(({ title, href, description, color, Icon }) => (
              <Link key={href} href={href} className="nav-mega-item" onClick={onSelect}>
                <span
                  className="nav-mega-icon"
                  style={{ backgroundColor: `${color}18`, color }}
                >
                  <Icon size={18} />
                </span>
                <div className="nav-mega-item-copy">
                  <b>
                    {title}
                    <ArrowUpRight size={13} className="nav-mega-arrow" />
                  </b>
                  <small>{description}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="nav-mega-spotlight">
          <NavDropdown3DOrb kind={kind} />
          <div className="nav-mega-spotlight-badge">
            <Sparkles size={12} />
            <span>{kind === 'products' ? 'CPAAS INFRASTRUCTURE' : 'CODE & DOCS'}</span>
          </div>
          <b>{kind === 'products' ? 'NanoMailer Email Cloud' : 'Developer Quickstart'}</b>
          <p>
            {kind === 'products'
              ? 'Unified REST API, SMTP :587 relay, verified DNS & campaign analytics.'
              : 'Copy-ready Node, Python, PHP & cURL examples with live endpoint testing.'}
          </p>
          <Link
            href={kind === 'products' ? '/email-api' : '/documentation'}
            className="nav-mega-spotlight-link"
            onClick={onSelect}
          >
            <span>{kind === 'products' ? 'Explore Email API' : 'Open API Docs'}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  )
}
