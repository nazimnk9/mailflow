'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

function getThemeColors(isDark: boolean) {
  return isDark
    ? {
        core: 0x38bdf8,
        coreEmissive: 0x0284c7,
        wire: 0x818cf8,
        ring1: 0x22d3ee,
        ring2: 0x60a5fa,
        ring3: 0x34d399,
        node: 0xe0f2fe,
        particles: 0x7dd3fc,
        ambient: 0x93c5fd,
        keyLight: 0x38bdf8,
        rimLight: 0xa78bfa,
      }
    : {
        core: 0x0284c7,
        coreEmissive: 0x1d4ed8,
        wire: 0x4f46e5,
        ring1: 0x0ea5e9,
        ring2: 0x2563eb,
        ring3: 0x059669,
        node: 0x0f172a,
        particles: 0x0284c7,
        ambient: 0xe0f2fe,
        keyLight: 0x38bdf8,
        rimLight: 0x6366f1,
      }
}

export function HeroOrbital3DScene({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const width = Math.max(260, container.clientWidth || 440)
    const height = Math.max(260, container.clientHeight || 400)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 0.25, 6.2)

    const isDarkInit = document.documentElement.classList.contains('dark')
    let palette = getThemeColors(isDarkInit)

    const ambientLight = new THREE.AmbientLight(palette.ambient, 1.35)
    scene.add(ambientLight)

    const keyLight = new THREE.PointLight(palette.keyLight, 4.5, 20)
    keyLight.position.set(3.5, 3.2, 4.2)
    scene.add(keyLight)

    const rimLight = new THREE.PointLight(palette.rimLight, 3.4, 20)
    rimLight.position.set(-3.6, -2.5, 3.2)
    scene.add(rimLight)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Central faceted crystalline core
    const coreGeo = new THREE.IcosahedronGeometry(1.08, 1)
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: palette.core,
      emissive: palette.coreEmissive,
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.2,
      transmission: 0.35,
      transparent: true,
      opacity: 0.92,
      flatShading: true,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    rootGroup.add(coreMesh)

    // Outer geodesic wireframe cage
    const wireGeo = new THREE.IcosahedronGeometry(1.42, 1)
    const wireMat = new THREE.MeshBasicMaterial({
      color: palette.wire,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    })
    const wireMesh = new THREE.Mesh(wireGeo, wireMat)
    rootGroup.add(wireMesh)

    // Three orbital communication rings (REST API, SMTP Relay, DNS Trust)
    const ringConfigs = [
      { radius: 1.92, tube: 0.022, tiltX: 1.15, tiltY: 0.35, color: palette.ring1 },
      { radius: 2.28, tube: 0.018, tiltX: -0.75, tiltY: 0.85, color: palette.ring2 },
      { radius: 2.62, tube: 0.015, tiltX: 0.35, tiltY: -1.1, color: palette.ring3 },
    ]

    const ringGroups: THREE.Group[] = []
    const ringMaterials: THREE.MeshBasicMaterial[] = []
    const packetMeshes: THREE.Mesh[] = []

    ringConfigs.forEach((cfg, idx) => {
      const rGroup = new THREE.Group()
      rGroup.rotation.set(cfg.tiltX, cfg.tiltY, idx * 0.4)

      const torusGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 96)
      const torusMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.58,
      })
      ringMaterials.push(torusMat)
      rGroup.add(new THREE.Mesh(torusGeo, torusMat))

      // Glowing data packet nodes orbiting on each ring
      for (let p = 0; p < 2; p++) {
        const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16)
        const nodeMat = new THREE.MeshBasicMaterial({ color: cfg.color })
        const node = new THREE.Mesh(nodeGeo, nodeMat)
        const angle = p * Math.PI + idx * 0.9
        node.position.set(Math.cos(angle) * cfg.radius, Math.sin(angle) * cfg.radius, 0)
        node.userData = { radius: cfg.radius, baseAngle: angle, speed: 0.65 + idx * 0.25 }
        packetMeshes.push(node)
        rGroup.add(node)
      }

      ringGroups.push(rGroup)
      rootGroup.add(rGroup)
    })

    // Ambient floating particle cloud
    const particleCount = 110
    const particlePositions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const r = 2.0 + Math.random() * 2.1
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      particlePositions[i * 3 + 2] = r * Math.cos(phi)
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: palette.particles,
      size: 0.05,
      transparent: true,
      opacity: 0.72,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    rootGroup.add(particles)

    let targetMouseX = 0
    let targetMouseY = 0
    let isVisible = true

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    }

    const handlePointerLeave = () => {
      targetMouseX = 0
      targetMouseY = 0
    }

    container.addEventListener('pointermove', handlePointerMove, { passive: true })
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    observer.observe(container)

    const themeObserver = new MutationObserver(() => {
      const dark = document.documentElement.classList.contains('dark')
      palette = getThemeColors(dark)
      coreMat.color.setHex(palette.core)
      coreMat.emissive.setHex(palette.coreEmissive)
      wireMat.color.setHex(palette.wire)
      particleMat.color.setHex(palette.particles)
      ambientLight.color.setHex(palette.ambient)
      keyLight.color.setHex(palette.keyLight)
      rimLight.color.setHex(palette.rimLight)
      ringMaterials[0]?.color.setHex(palette.ring1)
      ringMaterials[1]?.color.setHex(palette.ring2)
      ringMaterials[2]?.color.setHex(palette.ring3)
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const resizeObserver = new ResizeObserver(() => {
      if (!renderer || !container) return
      const w = Math.max(240, container.clientWidth)
      const h = Math.max(240, container.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!isVisible || !renderer) return

      const t = prefersReduced ? 0.5 : clock.getElapsedTime()

      coreMesh.rotation.y = t * 0.42
      coreMesh.rotation.x = Math.sin(t * 0.35) * 0.25
      wireMesh.rotation.y = -t * 0.24
      wireMesh.rotation.z = t * 0.16

      ringGroups.forEach((rg, idx) => {
        rg.rotation.z += (idx % 2 === 0 ? 1 : -1) * 0.0025
      })

      packetMeshes.forEach((node) => {
        const { radius, baseAngle, speed } = node.userData as {
          radius: number
          baseAngle: number
          speed: number
        }
        const a = baseAngle + t * speed
        node.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0)
      })

      particles.rotation.y = t * 0.08
      particles.rotation.x = Math.sin(t * 0.12) * 0.1

      rootGroup.rotation.y += (targetMouseX * 0.48 - rootGroup.rotation.y) * 0.06
      rootGroup.rotation.x += (targetMouseY * 0.34 - rootGroup.rotation.x) * 0.06
      rootGroup.position.y = Math.sin(t * 1.15) * 0.11

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      themeObserver.disconnect()
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      coreGeo.dispose()
      coreMat.dispose()
      wireGeo.dispose()
      wireMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      renderer?.dispose()
    }
  }, [])

  return (
    <div
      className={`hero-3d-stage ${hovered ? 'is-hovered' : ''} ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Interactive 3D NanoMailer Cloud Infrastructure"
    >
      <div className="hero-3d-glow" />
      <div ref={mountRef} className="hero-3d-canvas-wrap" />
      <div className="hero-3d-hud hero-3d-hud-top">
        <span className="hud-dot" />
        <span>POST /v1/mails/send-mail · 14ms</span>
      </div>
      <div className="hero-3d-hud hero-3d-hud-bottom">
        <span>SPF · DKIM · DMARC · SMTP :587</span>
      </div>
    </div>
  )
}

export function SectionAccent3DScene({
  variant = 'network',
  className = '',
}: {
  variant?: 'network' | 'shield' | 'cube'
  className?: string
}) {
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

    const width = Math.max(180, container.clientWidth || 260)
    const height = Math.max(160, container.clientHeight || 200)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50)
    camera.position.set(0, 0.2, 4.4)

    let palette = getThemeColors(document.documentElement.classList.contains('dark'))
    const ambient = new THREE.AmbientLight(palette.ambient, 1.3)
    const point = new THREE.PointLight(palette.keyLight, 4.2, 16)
    point.position.set(2.4, 2.5, 3.2)
    scene.add(ambient, point)

    const group = new THREE.Group()
    scene.add(group)

    const mainGeo =
      variant === 'shield'
        ? new THREE.OctahedronGeometry(1.05, 1)
        : variant === 'cube'
          ? new THREE.TorusKnotGeometry(0.74, 0.24, 96, 16)
          : new THREE.DodecahedronGeometry(1.0, 0)

    const mainMat = new THREE.MeshPhysicalMaterial({
      color: palette.core,
      emissive: palette.coreEmissive,
      emissiveIntensity: 0.36,
      roughness: 0.18,
      metalness: 0.25,
      flatShading: variant !== 'cube',
      transparent: true,
      opacity: 0.92,
    })
    const mainMesh = new THREE.Mesh(mainGeo, mainMat)
    group.add(mainMesh)

    const orbitGeo = new THREE.TorusGeometry(1.52, 0.022, 12, 72)
    const orbitMat = new THREE.MeshBasicMaterial({
      color: palette.ring1,
      transparent: true,
      opacity: 0.62,
    })
    const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat)
    orbitMesh.rotation.set(1.05, 0.4, 0)
    group.add(orbitMesh)

    let mx = 0
    let my = 0
    let isVisible = true

    const onMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2
      my = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    const onLeave = () => {
      mx = 0
      my = 0
    }

    container.addEventListener('pointermove', onMove, { passive: true })
    container.addEventListener('pointerleave', onLeave, { passive: true })

    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    visObserver.observe(container)

    const themeObs = new MutationObserver(() => {
      palette = getThemeColors(document.documentElement.classList.contains('dark'))
      mainMat.color.setHex(palette.core)
      mainMat.emissive.setHex(palette.coreEmissive)
      orbitMat.color.setHex(palette.ring1)
      ambient.color.setHex(palette.ambient)
      point.color.setHex(palette.keyLight)
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    let raf = 0
    const clock = new THREE.Clock()

    const tick = () => {
      raf = window.requestAnimationFrame(tick)
      if (!isVisible || !renderer) return
      const t = clock.getElapsedTime()
      mainMesh.rotation.y = t * 0.55
      mainMesh.rotation.x = Math.sin(t * 0.4) * 0.25
      orbitMesh.rotation.z = t * 0.45
      group.rotation.y += (mx * 0.45 - group.rotation.y) * 0.08
      group.rotation.x += (my * 0.35 - group.rotation.x) * 0.08
      group.position.y = Math.sin(t * 1.4) * 0.08
      renderer.render(scene, camera)
    }

    tick()

    return () => {
      window.cancelAnimationFrame(raf)
      visObserver.disconnect()
      themeObs.disconnect()
      container.removeEventListener('pointermove', onMove)
      container.removeEventListener('pointerleave', onLeave)
      mainGeo.dispose()
      mainMat.dispose()
      orbitGeo.dispose()
      orbitMat.dispose()
      renderer?.dispose()
    }
  }, [variant])

  return <div ref={mountRef} className={`section-accent-3d ${className}`} aria-hidden="true" />
}
