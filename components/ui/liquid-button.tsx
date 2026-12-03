'use client'

import { useEffect, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  onLiquidPointerDown,
  onLiquidPointerEnter,
  onLiquidPointerLeave,
  onLiquidPointerMove,
  type LiquidVariant,
} from '@/lib/liquid-button-engine'

export type LiquidButtonSize = 'sm' | 'md' | 'lg' | 'icon'

type CommonProps = {
  variant?: LiquidVariant
  size?: LiquidButtonSize
  loading?: boolean
  className?: string
  children?: ReactNode
}

export type LiquidButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined
  }

export type LiquidButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    href: string
  }

export type LiquidButtonProps = LiquidButtonAsButton | LiquidButtonAsLink

const VARIANT_CLASSES: Record<LiquidVariant, string> = {
  primary: 'button button-primary liquid-btn liquid-btn-primary',
  secondary: 'button button-secondary liquid-btn liquid-btn-secondary',
  danger: 'button button-danger liquid-btn liquid-btn-danger',
  'danger-icon': 'button button-danger-icon liquid-btn',
  white: 'button button-white liquid-btn liquid-btn-white',
  outline: 'button button-secondary liquid-btn liquid-btn-outline',
  ghost: 'button liquid-btn liquid-btn-ghost',
}

const SIZE_CLASSES: Record<LiquidButtonSize, string> = {
  sm: 'button-sm liquid-btn-sm',
  md: 'liquid-btn-md',
  lg: 'button-large liquid-btn-lg',
  icon: 'liquid-btn-icon',
}

export function LiquidButton(props: LiquidButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    loading = false,
    className,
    children,
    ...rest
  } = props

  const classes = cn(VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)

  if (typeof props.href === 'string') {
    const { href, ...anchorProps } = rest as Omit<LiquidButtonAsLink, keyof CommonProps>
    return (
      <Link
        href={href}
        data-liquid-variant={variant}
        className={classes}
        {...anchorProps}
      >
        <canvas className="liquid-btn-canvas" aria-hidden="true" />
        <span className="liquid-btn-content">{children}</span>
      </Link>
    )
  }

  const { type = 'button', disabled, ...buttonProps } = rest as Omit<
    LiquidButtonAsButton,
    keyof CommonProps
  >

  return (
    <button
      type={type}
      disabled={disabled || loading}
      data-liquid-variant={variant}
      className={classes}
      {...buttonProps}
    >
      <canvas className="liquid-btn-canvas" aria-hidden="true" />
      <span className="liquid-btn-content">{children}</span>
    </button>
  )
}

function findLiquidTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null
  return node.closest<HTMLElement>(
    '.button, .liquid-btn, .settings-edit-icon-btn, .row-action-icon, .icon-action-btn, .icon-btn-danger, .profile-popover-item, .theme-segmented-btn, .workspace-menu > button, .domain-health-link'
  )
}

export function LiquidButtonEnhancer() {
  useEffect(() => {
    let activeHoverTarget: HTMLElement | null = null

    const clearStaleHover = (nextTarget: HTMLElement | null) => {
      if (activeHoverTarget && activeHoverTarget !== nextTarget) {
        onLiquidPointerLeave(activeHoverTarget)
        activeHoverTarget = null
      }
    }

    const handlePointerOver = (e: PointerEvent) => {
      const target = findLiquidTarget(e.target)
      clearStaleHover(target)
      if (!target) return
      const related = findLiquidTarget(e.relatedTarget)
      if (target === related && activeHoverTarget === target) return
      activeHoverTarget = target
      onLiquidPointerEnter(target, e.clientX, e.clientY)
    }

    const handlePointerMove = (e: PointerEvent) => {
      const target = findLiquidTarget(e.target)
      clearStaleHover(target)
      if (!target) return
      activeHoverTarget = target
      onLiquidPointerMove(target, e.clientX, e.clientY)
    }

    const handlePointerOut = (e: PointerEvent) => {
      const target = findLiquidTarget(e.target)
      if (!target) return
      const related = findLiquidTarget(e.relatedTarget)
      if (target === related) return
      if (activeHoverTarget === target) {
        activeHoverTarget = null
      }
      onLiquidPointerLeave(target)
    }

    const handleWindowLeave = () => {
      clearStaleHover(null)
    }

    const handlePointerDown = (e: PointerEvent) => {
      const target = findLiquidTarget(e.target)
      if (!target) return
      onLiquidPointerDown(target, e.clientX, e.clientY)
    }

    const handlePointerUpOrClick = (e: MouseEvent) => {
      const target = findLiquidTarget(e.target)
      if (!target) return
      const cx = e.clientX
      const cy = e.clientY
      window.requestAnimationFrame(() => {
        const hoveredTarget =
          target.isConnected && target.matches(':hover')
            ? target
            : findLiquidTarget(document.elementFromPoint(cx, cy))
        if (hoveredTarget) {
          activeHoverTarget = hoveredTarget
          onLiquidPointerEnter(hoveredTarget, cx, cy)
        } else {
          clearStaleHover(null)
        }
      })
    }

    document.addEventListener('pointerover', handlePointerOver, { passive: true })
    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerout', handlePointerOut, { passive: true })
    document.addEventListener('pointerdown', handlePointerDown, { passive: true })
    document.addEventListener('click', handlePointerUpOrClick, { passive: true })
    document.addEventListener('mouseleave', handleWindowLeave, { passive: true })

    return () => {
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerout', handlePointerOut)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('click', handlePointerUpOrClick)
      document.removeEventListener('mouseleave', handleWindowLeave)
    }
  }, [])

  return null
}
