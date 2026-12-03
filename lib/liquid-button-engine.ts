'use client'

import * as THREE from 'three'
import gsap from 'gsap'

export type LiquidVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'danger-icon'
  | 'white'
  | 'outline'
  | 'ghost'

interface LiquidPalette {
  c1: [number, number, number]
  c2: [number, number, number]
  accent: [number, number, number]
  glow: [number, number, number]
  alpha: number
}

function getPalette(variant: LiquidVariant, isDark: boolean): LiquidPalette {
  switch (variant) {
    case 'danger-icon':
      return isDark
        ? {
            c1: [0.24, 0.06, 0.09],
            c2: [0.5, 0.12, 0.18],
            accent: [0.72, 0.18, 0.26],
            glow: [0.98, 0.48, 0.54],
            alpha: 0.84,
          }
        : {
            c1: [1.0, 0.94, 0.95],
            c2: [0.99, 0.8, 0.84],
            accent: [0.98, 0.62, 0.7],
            glow: [1.0, 0.9, 0.92],
            alpha: 0.84,
          }
    case 'danger':
      return isDark
        ? {
            c1: [0.62, 0.07, 0.14],
            c2: [0.95, 0.25, 0.36],
            accent: [1.0, 0.38, 0.48],
            glow: [1.0, 0.68, 0.72],
            alpha: 0.9,
          }
        : {
            c1: [0.68, 0.08, 0.14],
            c2: [0.96, 0.26, 0.32],
            accent: [1.0, 0.42, 0.45],
            glow: [1.0, 0.78, 0.8],
            alpha: 0.88,
          }
    case 'secondary':
    case 'outline':
      return isDark
        ? {
            c1: [0.08, 0.15, 0.28],
            c2: [0.14, 0.46, 0.86],
            accent: [0.34, 0.42, 0.96],
            glow: [0.42, 0.84, 1.0],
            alpha: 0.88,
          }
        : {
            c1: [0.89, 0.95, 1.0],
            c2: [0.36, 0.82, 0.98],
            accent: [0.38, 0.48, 0.98],
            glow: [0.16, 0.86, 0.95],
            alpha: 0.88,
          }
    case 'white':
      return isDark
        ? {
            c1: [0.1, 0.2, 0.38],
            c2: [0.18, 0.52, 0.94],
            accent: [0.38, 0.48, 0.98],
            glow: [0.55, 0.88, 1.0],
            alpha: 0.88,
          }
        : {
            c1: [0.93, 0.97, 1.0],
            c2: [0.42, 0.84, 0.99],
            accent: [0.4, 0.46, 0.98],
            glow: [0.18, 0.88, 0.96],
            alpha: 0.88,
          }
    case 'ghost':
      return isDark
        ? {
            c1: [0.08, 0.16, 0.3],
            c2: [0.18, 0.48, 0.9],
            accent: [0.38, 0.45, 0.96],
            glow: [0.48, 0.84, 1.0],
            alpha: 0.72,
          }
        : {
            c1: [0.9, 0.96, 1.0],
            c2: [0.4, 0.84, 0.98],
            accent: [0.42, 0.52, 0.98],
            glow: [0.2, 0.88, 0.96],
            alpha: 0.78,
          }
    case 'primary':
    default:
      return isDark
        ? {
            c1: [0.03, 0.3, 0.78],
            c2: [0.06, 0.68, 0.96],
            accent: [0.32, 0.46, 1.0],
            glow: [0.62, 0.92, 1.0],
            alpha: 0.92,
          }
        : {
            c1: [0.04, 0.28, 0.82],
            c2: [0.04, 0.66, 0.95],
            accent: [0.34, 0.44, 0.98],
            glow: [0.66, 0.94, 1.0],
            alpha: 0.92,
          }
  }
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform vec2 uClickPos;
  uniform float uClickWave;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uAccent;
  uniform vec3 uGlow;
  uniform float uAlpha;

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

  void main() {
    vec2 uv = vUv;
    float t = uTime * 1.6;

    // Flowing water wave distortion
    float wave1 = sin(uv.x * 8.5 + t * 1.25 + noise(uv * 3.5 + t * 0.35) * 3.5);
    float wave2 = cos(uv.y * 10.0 - t * 1.45 + noise(uv * 5.0 - t * 0.28) * 3.0);
    float caustic = (wave1 * 0.5 + wave2 * 0.5) * 0.5 + 0.5;

    // Pointer interactive ripple & water aura
    float dist = distance(uv, uMouse);
    float pointerRipple = sin(dist * 26.0 - t * 5.2) * exp(-dist * 3.4) * uHover;
    float pointerAura = exp(-dist * 3.2) * 0.32 * uHover;

    // Click shockwave ring
    float clickDist = distance(uv, uClickPos);
    float shockRing = exp(-abs(clickDist - uClickWave * 1.2) * 15.0) * (1.0 - uClickWave);

    // Liquid gradient blend + iridescent caustic sheen
    float blend = clamp(uv.x * 0.35 + caustic * 0.52 + pointerRipple * 0.45 + pointerAura * 0.5, 0.0, 1.0);
    vec3 col = mix(uColor1, uColor2, blend);

    float accentBand = clamp(sin(uv.x * 5.0 - uv.y * 4.0 + t * 1.1) * 0.5 + 0.5, 0.0, 1.0) * (0.28 + 0.34 * uHover);
    col = mix(col, uAccent, accentBand * (0.35 + pointerAura));

    float specular = pow(clamp(caustic * 0.78 + pointerRipple * 0.72 + pointerAura, 0.0, 1.0), 3.2);
    col = mix(col, uGlow, clamp(specular * (0.28 + 0.38 * uHover), 0.0, 0.68));
    col = mix(col, uGlow, clamp(shockRing * 0.62, 0.0, 0.72));

    // Subtle top liquid meniscus highlight
    float meniscus = smoothstep(0.76, 1.0, uv.y) * 0.14;
    col += uGlow * meniscus;

    gl_FragColor = vec4(clamp(col, 0.0, 0.94), uAlpha);
  }
`

interface SharedEngine {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.OrthographicCamera
  material: THREE.ShaderMaterial
  canvas: HTMLCanvasElement
}

let sharedEngine: SharedEngine | null = null

function getSharedEngine(): SharedEngine | null {
  if (typeof window === 'undefined') return null
  if (sharedEngine) return sharedEngine

  try {
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 96

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    renderer.setSize(320, 96, false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uClickPos: { value: new THREE.Vector2(0.5, 0.5) },
        uClickWave: { value: 1 },
        uColor1: { value: new THREE.Vector3(0.04, 0.28, 0.82) },
        uColor2: { value: new THREE.Vector3(0.04, 0.66, 0.95) },
        uAccent: { value: new THREE.Vector3(0.34, 0.44, 0.98) },
        uGlow: { value: new THREE.Vector3(0.66, 0.94, 1.0) },
        uAlpha: { value: 0.92 },
      },
    })

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    scene.add(mesh)

    sharedEngine = { renderer, scene, camera, material, canvas }
    return sharedEngine
  } catch {
    return null
  }
}

interface ButtonState {
  isHovered: boolean
  isPinned: boolean
  hover: number
  clickWave: number
  mouseX: number
  mouseY: number
  clickX: number
  clickY: number
  rafId: number | null
  variant: LiquidVariant
}

const activeStates = new WeakMap<HTMLElement, ButtonState>()

export function detectLiquidVariant(el: HTMLElement): LiquidVariant {
  const dataVariant = el.getAttribute('data-liquid-variant') as LiquidVariant | null
  if (dataVariant) return dataVariant
  const cls = el.className || ''
  if (
    cls.includes('button-danger-icon') ||
    cls.includes('icon-btn-danger') ||
    cls.includes('row-action-icon-danger') ||
    cls.includes('profile-signout-item') ||
    (cls.includes('icon-action-btn') && cls.includes('danger'))
  ) {
    return 'danger-icon'
  }
  if (cls.includes('button-danger') || cls.includes('bg-destructive')) return 'danger'
  if (cls.includes('button-white')) return 'white'
  if (cls.includes('is-active') && cls.includes('theme-segmented-btn')) {
    return 'primary'
  }
  if (
    cls.includes('button-secondary') ||
    cls.includes('border-border') ||
    cls.includes('settings-edit-icon-btn') ||
    cls.includes('row-action-icon') ||
    cls.includes('icon-action-btn') ||
    cls.includes('domain-health-link')
  ) {
    return 'secondary'
  }
  if (cls.includes('button-primary') || cls.includes('bg-primary')) return 'primary'
  return 'secondary'
}

function ensureCanvas(el: HTMLElement): HTMLCanvasElement {
  let canvas = el.querySelector<HTMLCanvasElement>(':scope > canvas.liquid-btn-canvas')
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.className = 'liquid-btn-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    el.prepend(canvas)
  }
  return canvas
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
}

function startRenderLoop(el: HTMLElement, state: ButtonState) {
  if (prefersReducedMotion()) return
  if (state.rafId !== null) {
    ensureCanvas(el)
    return
  }
  const engine = getSharedEngine()
  if (!engine) return

  let targetCanvas = ensureCanvas(el)
  let ctx = targetCanvas.getContext('2d')
  if (!ctx) return

  const renderFrame = (now: number) => {
    if (!el.isConnected) {
      state.isHovered = false
      state.rafId = null
      return
    }

    if (!targetCanvas.isConnected) {
      targetCanvas = ensureCanvas(el)
      const nextCtx = targetCanvas.getContext('2d')
      if (!nextCtx) {
        state.rafId = null
        return
      }
      ctx = nextCtx
    }
    if (!ctx) {
      state.rafId = null
      return
    }

    const rect = el.getBoundingClientRect()
    const w = Math.round(rect.width)
    const h = Math.round(rect.height)
    if (w < 2 || h < 2) {
      if (state.isHovered || state.hover > 0.01 || state.clickWave < 0.99) {
        state.rafId = window.requestAnimationFrame(renderFrame)
      } else {
        state.rafId = null
      }
      return
    }

    if (targetCanvas.width !== w || targetCanvas.height !== h) {
      targetCanvas.width = w
      targetCanvas.height = h
    }

    const isDark = document.documentElement.classList.contains('dark')
    const pal = getPalette(state.variant, isDark)
    const u = engine.material.uniforms
    u.uTime.value = now * 0.001
    u.uMouse.value.set(state.mouseX, 1 - state.mouseY)
    u.uHover.value = state.hover
    u.uClickPos.value.set(state.clickX, 1 - state.clickY)
    u.uClickWave.value = state.clickWave
    u.uColor1.value.set(pal.c1[0], pal.c1[1], pal.c1[2])
    u.uColor2.value.set(pal.c2[0], pal.c2[1], pal.c2[2])
    u.uAccent.value.set(pal.accent[0], pal.accent[1], pal.accent[2])
    u.uGlow.value.set(pal.glow[0], pal.glow[1], pal.glow[2])
    u.uAlpha.value = pal.alpha

    engine.renderer.render(engine.scene, engine.camera)
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(engine.canvas, 0, 0, w, h)

    if (state.isPinned || state.isHovered || state.hover > 0.01 || state.clickWave < 0.99) {
      state.rafId = window.requestAnimationFrame(renderFrame)
    } else {
      ctx.clearRect(0, 0, w, h)
      state.rafId = null
    }
  }

  state.rafId = window.requestAnimationFrame(renderFrame)
}

function getOrCreateState(el: HTMLElement): ButtonState {
  let state = activeStates.get(el)
  if (!state) {
    state = {
      isHovered: false,
      isPinned: false,
      hover: 0,
      clickWave: 1,
      mouseX: 0.5,
      mouseY: 0.5,
      clickX: 0.5,
      clickY: 0.5,
      rafId: null,
      variant: detectLiquidVariant(el),
    }
    activeStates.set(el, state)
  } else {
    state.variant = detectLiquidVariant(el)
  }
  return state
}

export function setLiquidPinned(el: HTMLElement, pinned: boolean) {
  const state = getOrCreateState(el)
  state.variant = detectLiquidVariant(el)
  if (state.isPinned === pinned) return
  state.isPinned = pinned
  gsap.killTweensOf(state)
  if (pinned) {
    state.hover = Math.max(state.hover, 0.45)
    gsap.to(state, {
      hover: state.isHovered ? 1 : 0.72,
      duration: 0.35,
      ease: 'power2.out',
    })
    startRenderLoop(el, state)
  } else {
    gsap.to(state, {
      hover: state.isHovered ? 1 : 0,
      duration: 0.25,
      ease: 'power2.out',
    })
  }
}

export function onLiquidPointerEnter(el: HTMLElement, clientX: number, clientY: number) {
  if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return
  const state = getOrCreateState(el)
  state.isHovered = true
  state.hover = Math.max(state.hover, 0.12)
  const rect = el.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    state.mouseX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    state.mouseY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
  }

  if (!prefersReducedMotion()) {
    gsap.killTweensOf(el)
    gsap.to(el, {
      scale: 1.02,
      y: -1.5,
      duration: 0.38,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    })
  }

  gsap.killTweensOf(state)
  gsap.to(state, {
    hover: 1,
    duration: 0.28,
    ease: 'power2.out',
  })
  startRenderLoop(el, state)
}

export function onLiquidPointerMove(el: HTMLElement, clientX: number, clientY: number) {
  if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return
  const state = activeStates.get(el)
  if (!state || !state.isHovered || state.rafId === null) {
    onLiquidPointerEnter(el, clientX, clientY)
    return
  }
  const rect = el.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    gsap.to(state, {
      mouseX: nx,
      mouseY: ny,
      duration: 0.18,
      ease: 'power2.out',
    })
    el.style.setProperty('--liquid-x', `${(nx * 100).toFixed(1)}%`)
    el.style.setProperty('--liquid-y', `${(ny * 100).toFixed(1)}%`)
  }
}

export function onLiquidPointerLeave(el: HTMLElement) {
  const state = activeStates.get(el)
  if (!prefersReducedMotion()) {
    gsap.to(el, {
      scale: 1,
      y: 0,
      duration: 0.42,
      ease: 'elastic.out(1, 0.5)',
      overwrite: 'auto',
      clearProps: 'transform',
    })
  }
  if (state) {
    state.isHovered = false
    gsap.killTweensOf(state)
    gsap.to(state, {
      hover: state.isPinned ? 0.72 : 0,
      duration: 0.35,
      ease: 'power2.out',
    })
  }
}

export function onLiquidPointerDown(el: HTMLElement, clientX: number, clientY: number) {
  if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return
  const state = getOrCreateState(el)
  const rect = el.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    state.clickX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    state.clickY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
  }
  state.clickWave = 0

  if (!prefersReducedMotion()) {
    gsap.fromTo(
      el,
      { scale: 0.96 },
      { scale: 1.02, duration: 0.4, ease: 'elastic.out(1.1, 0.45)', overwrite: 'auto' }
    )
  }

  gsap.to(state, {
    clickWave: 1,
    duration: 0.65,
    ease: 'power2.out',
  })
  startRenderLoop(el, state)
}
