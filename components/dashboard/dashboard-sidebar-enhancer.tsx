'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import {
  onLiquidPointerDown,
  onLiquidPointerEnter,
  onLiquidPointerLeave,
  onLiquidPointerMove,
  setLiquidPinned,
} from '@/lib/liquid-button-engine'

function syncSidebarLinks() {
  const links = document.querySelectorAll<HTMLElement>('.dashboard-sidebar .sidebar-link')
  links.forEach((link) => {
    const isActive = link.classList.contains('sidebar-link-active')
    const nextVariant = isActive ? 'primary' : 'secondary'
    if (link.getAttribute('data-liquid-variant') !== nextVariant) {
      link.setAttribute('data-liquid-variant', nextVariant)
    }
    setLiquidPinned(link, isActive)
  })
}

export function DashboardSidebarEnhancer({ route }: { route: string }) {
  const bgRef = useRef<HTMLDivElement | null>(null)

  // 1. Subtle interactive Three.js 3D particle & glow backdrop inside the sidebar
  useEffect(() => {
    const container = bgRef.current
    if (!container) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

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

    const w = Math.max(120, container.clientWidth || 260)
    const h = Math.max(300, container.clientHeight || 720)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(w, h)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 40)
    camera.position.set(0, 0, 8)

    const getColors = (isDark: boolean) => ({
      particle: isDark ? 0x38bdf8 : 0x0ea5e9,
      particleOpacity: isDark ? 0.14 : 0.08,
      ring: isDark ? 0x818cf8 : 0x3b82f6,
      ringOpacity: isDark ? 0.05 : 0.03,
    })

    let cols = getColors(document.documentElement.classList.contains('dark'))

    const count = 44
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4.5
      pos[i * 3 + 1] = (Math.random() - 0.5) * 11
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3 - 1
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({
      color: cols.particle,
      size: 0.08,
      transparent: true,
      opacity: cols.particleOpacity,
    })
    const points = new THREE.Points(pGeo, pMat)
    scene.add(points)

    const ringGeo = new THREE.TorusGeometry(2.1, 0.02, 10, 64)
    const ringMat = new THREE.MeshBasicMaterial({
      color: cols.ring,
      transparent: true,
      opacity: cols.ringOpacity,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.position.set(0.4, 1.5, -2.5)
    ring.rotation.set(1.1, 0.4, 0)
    scene.add(ring)

    let targetY = 0
    const sidebarEl = container.closest('.dashboard-sidebar')
    const handleSidebarMove = (e: Event) => {
      const pe = e as PointerEvent
      const rect = container.getBoundingClientRect()
      if (rect.height > 0) {
        targetY = ((pe.clientY - rect.top) / rect.height - 0.5) * 2
      }
    }
    sidebarEl?.addEventListener('pointermove', handleSidebarMove, { passive: true })

    const resizeObs = new ResizeObserver(() => {
      if (!renderer || !container) return
      const nw = Math.max(60, container.clientWidth)
      const nh = Math.max(240, container.clientHeight)
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    })
    resizeObs.observe(container)

    const themeObs = new MutationObserver(() => {
      cols = getColors(document.documentElement.classList.contains('dark'))
      pMat.color.setHex(cols.particle)
      pMat.opacity = cols.particleOpacity
      ringMat.color.setHex(cols.ring)
      ringMat.opacity = cols.ringOpacity
    })
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    let raf = 0
    const clock = new THREE.Clock()
    const tick = () => {
      raf = window.requestAnimationFrame(tick)
      if (document.hidden || !renderer) return
      const t = prefersReduced ? 0.4 : clock.getElapsedTime()
      points.rotation.y = t * 0.08
      points.position.y += (-targetY * 0.65 - points.position.y) * 0.05
      ring.rotation.z = t * 0.22
      ring.position.y = 1.5 - targetY * 0.85
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      window.cancelAnimationFrame(raf)
      sidebarEl?.removeEventListener('pointermove', handleSidebarMove)
      resizeObs.disconnect()
      themeObs.disconnect()
      pGeo.dispose()
      pMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      renderer?.dispose()
    }
  }, [])

  // 2. GSAP + Three.js Water-Liquid Link Choreography
  useEffect(() => {
    const sidebar = bgRef.current?.closest('.dashboard-sidebar')
    if (!sidebar) return

    let activeHoverLink: HTMLElement | null = null
    const findLink = (node: EventTarget | null) =>
      node instanceof Element ? node.closest<HTMLElement>('.sidebar-link') : null

    const clearStale = (next: HTMLElement | null) => {
      if (activeHoverLink && activeHoverLink !== next) {
        onLiquidPointerLeave(activeHoverLink)
        const icon = activeHoverLink.querySelector('svg')
        if (icon) gsap.to(icon, { scale: 1, duration: 0.22, clearProps: 'transform' })
        activeHoverLink = null
      }
    }

    const onOver = (e: Event) => {
      const pe = e as PointerEvent
      const target = findLink(pe.target)
      clearStale(target)
      if (!target) return
      const related = findLink(pe.relatedTarget)
      if (target === related && activeHoverLink === target) return
      activeHoverLink = target
      onLiquidPointerEnter(target, pe.clientX, pe.clientY)
      const icon = target.querySelector('svg')
      if (icon && !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
        gsap.to(icon, { scale: 1.14, duration: 0.26, ease: 'back.out(2)' })
      }
    }

    const onMove = (e: Event) => {
      const pe = e as PointerEvent
      const target = findLink(pe.target)
      clearStale(target)
      if (!target) return
      activeHoverLink = target
      onLiquidPointerMove(target, pe.clientX, pe.clientY)
    }

    const onOut = (e: Event) => {
      const pe = e as PointerEvent
      const target = findLink(pe.target)
      if (!target) return
      const related = findLink(pe.relatedTarget)
      if (target === related) return
      if (activeHoverLink === target) activeHoverLink = null
      onLiquidPointerLeave(target)
      const icon = target.querySelector('svg')
      if (icon) gsap.to(icon, { scale: 1, duration: 0.22, clearProps: 'transform' })
    }

    const onDown = (e: Event) => {
      const pe = e as PointerEvent
      const target = findLink(pe.target)
      if (!target) return
      onLiquidPointerDown(target, pe.clientX, pe.clientY)
    }

    const initTimer = window.setTimeout(() => {
      syncSidebarLinks()
    }, 20)

    sidebar.addEventListener('pointerover', onOver, { passive: true })
    sidebar.addEventListener('pointermove', onMove, { passive: true })
    sidebar.addEventListener('pointerout', onOut, { passive: true })
    sidebar.addEventListener('pointerdown', onDown, { passive: true })

    return () => {
      window.clearTimeout(initTimer)
      sidebar.removeEventListener('pointerover', onOver)
      sidebar.removeEventListener('pointermove', onMove)
      sidebar.removeEventListener('pointerout', onOut)
      sidebar.removeEventListener('pointerdown', onDown)
    }
  }, [route])

  useEffect(() => {
    const links = document.querySelectorAll<HTMLElement>('.dashboard-sidebar .sidebar-link')
    if (
      links.length > 0 &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ) {
      gsap.fromTo(
        links,
        { x: -12, opacity: 0.3 },
        {
          x: 0,
          opacity: 1,
          duration: 0.38,
          stagger: 0.02,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      )
    }
  }, [])

  return <div ref={bgRef} className="sidebar-3d-ambient" aria-hidden="true" />
}
