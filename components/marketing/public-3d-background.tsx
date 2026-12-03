'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import * as THREE from 'three'
import gsap from 'gsap'

const BG_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const BG_FRAGMENT = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform vec3 uBase;
  uniform vec3 uRibbon1;
  uniform vec3 uRibbon2;
  uniform vec3 uRibbon3;
  uniform float uIntensity;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.22;

    vec2 p = uv * 2.4 + vec2(uMouse.x * 0.22, -uMouse.y * 0.22 + uScroll * 0.55);
    float q = fbm(p + vec2(t * 0.65, -t * 0.45));
    float r = fbm(p + q * 1.55 + vec2(-t * 0.5, t * 0.6));

    float waveA = smoothstep(0.26, 0.82, sin((uv.x * 2.6 + uv.y * 1.5 + r * 2.4) * 2.3 - t * 2.0) * 0.5 + 0.5);
    float waveB = smoothstep(0.30, 0.86, cos((uv.x * 1.8 - uv.y * 2.3 + q * 2.1) * 2.1 + t * 1.6) * 0.5 + 0.5);

    vec2 cursorUv = vec2(0.5 + uMouse.x * 0.42, 0.5 - uMouse.y * 0.42);
    float cursorGlow = exp(-distance(uv, cursorUv) * 2.8);

    vec3 col = uBase;
    col = mix(col, uRibbon1, waveA * uIntensity);
    col = mix(col, uRibbon2, waveB * uIntensity * 0.9);
    col = mix(col, uRibbon3, cursorGlow * uIntensity * 0.78);

    gl_FragColor = vec4(col, 1.0);
  }
`

function createNodeTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.32, 'rgba(255,255,255,0.75)')
  grad.addColorStop(0.7, 'rgba(255,255,255,0.15)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function getScenePalette(isDark: boolean) {
  return isDark
    ? {
        base: [0.035, 0.05, 0.095] as [number, number, number],
        ribbon1: [0.04, 0.18, 0.34] as [number, number, number],
        ribbon2: [0.14, 0.11, 0.32] as [number, number, number],
        ribbon3: [0.05, 0.3, 0.46] as [number, number, number],
        intensity: 0.22,
        knotColor: 0x38bdf8,
        knotEmissive: 0x4f46e5,
        knotOpacity: 0.07,
        wireColor: 0x818cf8,
        wireOpacity: 0.045,
        nodeColor: 0x7dd3fc,
        nodeOpacity: 0.22,
        lineColor: 0x38bdf8,
        lineOpacity: 0.05,
      }
    : {
        base: [0.992, 0.996, 1.0] as [number, number, number],
        ribbon1: [0.93, 0.97, 1.0] as [number, number, number],
        ribbon2: [0.94, 0.95, 1.0] as [number, number, number],
        ribbon3: [0.9, 0.96, 1.0] as [number, number, number],
        intensity: 0.24,
        knotColor: 0x0ea5e9,
        knotEmissive: 0x4f46e5,
        knotOpacity: 0.05,
        wireColor: 0x6366f1,
        wireOpacity: 0.035,
        nodeColor: 0x0284c7,
        nodeOpacity: 0.18,
        lineColor: 0x0ea5e9,
        lineOpacity: 0.045,
      }
}

export function Public3DBackground() {
  const pathname = usePathname()
  const mountRef = useRef<HTMLDivElement | null>(null)

  const isDashboard =
    pathname?.startsWith('/app') || pathname?.startsWith('/dashboard')

  useEffect(() => {
    if (isDashboard) return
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
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    const width = window.innerWidth
    const height = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(width, height)
    renderer.autoClear = false
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    let palette = getScenePalette(document.documentElement.classList.contains('dark'))

    // Layer 1: Fullscreen Interactive Silk Aurora Shader
    const bgScene = new THREE.Scene()
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERTEX,
      fragmentShader: BG_FRAGMENT,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
        uBase: { value: new THREE.Vector3(...palette.base) },
        uRibbon1: { value: new THREE.Vector3(...palette.ribbon1) },
        uRibbon2: { value: new THREE.Vector3(...palette.ribbon2) },
        uRibbon3: { value: new THREE.Vector3(...palette.ribbon3) },
        uIntensity: { value: palette.intensity },
      },
    })
    const bgQuadGeo = new THREE.PlaneGeometry(2, 2)
    bgScene.add(new THREE.Mesh(bgQuadGeo, bgMat))

    // Layer 2: Sculptural 3D Torus-Knot + Interactive 3D Constellation Network
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 80)
    camera.position.set(0, 0, 13)

    const ambient = new THREE.AmbientLight(0xffffff, 1.2)
    const keyLight = new THREE.PointLight(0x38bdf8, 8, 35)
    keyLight.position.set(6, 5, 8)
    const rimLight = new THREE.PointLight(0x818cf8, 7, 35)
    rimLight.position.set(-7, -4, 6)
    scene.add(ambient, keyLight, rimLight)

    // Sculptural 3D Knot & Outer Geodesic Halo
    const sculptureGroup = new THREE.Group()
    sculptureGroup.position.set(3.4, 0.3, -4.5)
    scene.add(sculptureGroup)

    const knotGeo = new THREE.TorusKnotGeometry(2.3, 0.56, 128, 24)
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: palette.knotColor,
      emissive: palette.knotEmissive,
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.25,
      transparent: true,
      opacity: palette.knotOpacity,
    })
    const knotMesh = new THREE.Mesh(knotGeo, knotMat)
    sculptureGroup.add(knotMesh)

    const haloGeo = new THREE.IcosahedronGeometry(3.8, 1)
    const haloMat = new THREE.MeshBasicMaterial({
      color: palette.wireColor,
      wireframe: true,
      transparent: true,
      opacity: palette.wireOpacity,
    })
    const haloMesh = new THREE.Mesh(haloGeo, haloMat)
    sculptureGroup.add(haloMesh)

    // Interactive 3D Constellation Network (Nodes + Dynamic LineSegments)
    const nodeCount = 52
    const nodePositions = new Float32Array(nodeCount * 3)
    const nodeVelocities: Array<{ vx: number; vy: number; vz: number }> = []
    for (let i = 0; i < nodeCount; i++) {
      nodePositions[i * 3] = (Math.random() - 0.5) * 22
      nodePositions[i * 3 + 1] = (Math.random() - 0.5) * 13
      nodePositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5
      nodeVelocities.push({
        vx: (Math.random() - 0.5) * 0.012,
        vy: (Math.random() - 0.5) * 0.01,
        vz: (Math.random() - 0.5) * 0.008,
      })
    }

    const nodeGeo = new THREE.BufferGeometry()
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3))
    const nodeTex = createNodeTexture()
    const nodeMat = new THREE.PointsMaterial({
      color: palette.nodeColor,
      size: 0.26,
      map: nodeTex ?? undefined,
      transparent: true,
      opacity: palette.nodeOpacity,
      depthWrite: false,
    })
    const nodesPoints = new THREE.Points(nodeGeo, nodeMat)
    scene.add(nodesPoints)

    const maxSegments = (nodeCount * (nodeCount - 1)) / 2
    const linePositions = new Float32Array(maxSegments * 6)
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: palette.lineColor,
      transparent: true,
      opacity: palette.lineOpacity,
    })
    const constellationLines = new THREE.LineSegments(lineGeo, lineMat)
    scene.add(constellationLines)

    const motionState = { mouseX: 0, mouseY: 0, scrollProgress: 0 }

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
      gsap.to(motionState, {
        mouseX: nx,
        mouseY: ny,
        duration: 0.85,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      )
      const prog = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      gsap.to(motionState, {
        scrollProgress: prog,
        duration: 0.65,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const handleResize = () => {
      if (!renderer) return
      const w = window.innerWidth
      const h = window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })

    const themeObserver = new MutationObserver(() => {
      palette = getScenePalette(document.documentElement.classList.contains('dark'))
      bgMat.uniforms.uBase.value.set(...palette.base)
      bgMat.uniforms.uRibbon1.value.set(...palette.ribbon1)
      bgMat.uniforms.uRibbon2.value.set(...palette.ribbon2)
      bgMat.uniforms.uRibbon3.value.set(...palette.ribbon3)
      bgMat.uniforms.uIntensity.value = palette.intensity
      knotMat.color.setHex(palette.knotColor)
      knotMat.emissive.setHex(palette.knotEmissive)
      knotMat.opacity = palette.knotOpacity
      haloMat.color.setHex(palette.wireColor)
      haloMat.opacity = palette.wireOpacity
      nodeMat.color.setHex(palette.nodeColor)
      nodeMat.opacity = palette.nodeOpacity
      lineMat.color.setHex(palette.lineColor)
      lineMat.opacity = palette.lineOpacity
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (document.hidden || !renderer) return

      const t = prefersReduced ? 0.5 : clock.getElapsedTime()

      bgMat.uniforms.uTime.value = t
      bgMat.uniforms.uMouse.value.set(motionState.mouseX, motionState.mouseY)
      bgMat.uniforms.uScroll.value = motionState.scrollProgress

      // Sculptural 3D knot + halo scroll & pointer choreography
      knotMesh.rotation.x = t * 0.22 + motionState.scrollProgress * 2.1
      knotMesh.rotation.y = t * 0.28 + motionState.mouseX * 0.45
      haloMesh.rotation.y = -t * 0.14
      haloMesh.rotation.z = t * 0.1
      sculptureGroup.position.x = 3.4 - motionState.scrollProgress * 6.8 + motionState.mouseX * 0.45
      sculptureGroup.position.y = Math.sin(t * 0.55) * 0.5 - motionState.mouseY * 0.35

      // Update 3D constellation nodes + interactive cursor attraction
      if (!prefersReduced) {
        const cursorWorldX = motionState.mouseX * 9.5
        const cursorWorldY = -motionState.mouseY * 5.5

        for (let i = 0; i < nodeCount; i++) {
          const ix = i * 3
          const v = nodeVelocities[i]
          nodePositions[ix] += v.vx
          nodePositions[ix + 1] += v.vy
          nodePositions[ix + 2] += v.vz

          // Subtle cursor magnetic pull
          const dx = cursorWorldX - nodePositions[ix]
          const dy = cursorWorldY - nodePositions[ix + 1]
          const distSq = dx * dx + dy * dy
          if (distSq < 18 && distSq > 0.15) {
            nodePositions[ix] += dx * 0.0028
            nodePositions[ix + 1] += dy * 0.0028
          }

          if (nodePositions[ix] > 11 || nodePositions[ix] < -11) v.vx *= -1
          if (nodePositions[ix + 1] > 6.5 || nodePositions[ix + 1] < -6.5) v.vy *= -1
          if (nodePositions[ix + 2] > 2.5 || nodePositions[ix + 2] < -5.5) v.vz *= -1
        }
        nodeGeo.attributes.position.needsUpdate = true

        // Rebuild nearby constellation connections
        let segIdx = 0
        const maxDistSq = 14.5
        for (let i = 0; i < nodeCount; i++) {
          const ix = i * 3
          for (let j = i + 1; j < nodeCount; j++) {
            const jx = j * 3
            const dx = nodePositions[ix] - nodePositions[jx]
            const dy = nodePositions[ix + 1] - nodePositions[jx + 1]
            const dz = nodePositions[ix + 2] - nodePositions[jx + 2]
            if (dx * dx + dy * dy + dz * dz < maxDistSq) {
              const offset = segIdx * 6
              linePositions[offset] = nodePositions[ix]
              linePositions[offset + 1] = nodePositions[ix + 1]
              linePositions[offset + 2] = nodePositions[ix + 2]
              linePositions[offset + 3] = nodePositions[jx]
              linePositions[offset + 4] = nodePositions[jx + 1]
              linePositions[offset + 5] = nodePositions[jx + 2]
              segIdx++
            }
          }
        }
        lineGeo.setDrawRange(0, segIdx * 2)
        lineGeo.attributes.position.needsUpdate = true
      }

      camera.position.x = motionState.mouseX * 0.55
      camera.position.y = -motionState.mouseY * 0.4

      renderer.clear()
      renderer.render(bgScene, bgCam)
      renderer.clearDepth()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      themeObserver.disconnect()
      gsap.killTweensOf(motionState)
      bgQuadGeo.dispose()
      bgMat.dispose()
      knotGeo.dispose()
      knotMat.dispose()
      haloGeo.dispose()
      haloMat.dispose()
      nodeGeo.dispose()
      nodeMat.dispose()
      nodeTex?.dispose()
      lineGeo.dispose()
      lineMat.dispose()
      renderer?.dispose()
    }
  }, [isDashboard])

  if (isDashboard) return null

  return (
    <div className="public-3d-bg" aria-hidden="true">
      <div ref={mountRef} className="public-3d-bg-canvas" />
    </div>
  )
}
