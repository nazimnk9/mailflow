'use client'

import { useEffect } from 'react'
import {
  onLiquidPointerDown,
  onLiquidPointerEnter,
  onLiquidPointerLeave,
  onLiquidPointerMove,
  setLiquidPinned,
} from '@/lib/liquid-button-engine'

const TAB_SELECTOR =
  '.section-tabs > a, .section-tabs > button, .settings-nav > button, .code-example-head > div > button, .theme-segmented-btn'

function findTabTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null
  return node.closest<HTMLElement>(TAB_SELECTOR)
}

function syncDashboardTabs() {
  const tabItems = document.querySelectorAll<HTMLElement>(TAB_SELECTOR)
  tabItems.forEach((tab) => {
    const isActive =
      tab.classList.contains('active') ||
      tab.classList.contains('is-active') ||
      tab.classList.contains('code-tab-active')
    const nextVariant = isActive ? 'primary' : 'secondary'
    if (tab.getAttribute('data-liquid-variant') !== nextVariant) {
      tab.setAttribute('data-liquid-variant', nextVariant)
    }
    // Selected tab keeps fixed primary liquid animation; unselected tab animates only on hover
    setLiquidPinned(tab, isActive)
  })
}

export function DashboardTabEnhancer({ route }: { route: string }) {
  useEffect(() => {
    let activeHoverTab: HTMLElement | null = null

    const clearStale = (next: HTMLElement | null) => {
      if (activeHoverTab && activeHoverTab !== next) {
        onLiquidPointerLeave(activeHoverTab)
        activeHoverTab = null
      }
    }

    const handlePointerOver = (e: PointerEvent) => {
      const target = findTabTarget(e.target)
      clearStale(target)
      if (!target) return
      const related = findTabTarget(e.relatedTarget)
      if (target === related && activeHoverTab === target) return
      activeHoverTab = target
      onLiquidPointerEnter(target, e.clientX, e.clientY)
    }

    const handlePointerMove = (e: PointerEvent) => {
      const target = findTabTarget(e.target)
      clearStale(target)
      if (!target) return
      activeHoverTab = target
      onLiquidPointerMove(target, e.clientX, e.clientY)
    }

    const handlePointerOut = (e: PointerEvent) => {
      const target = findTabTarget(e.target)
      if (!target) return
      const related = findTabTarget(e.relatedTarget)
      if (target === related) return
      if (activeHoverTab === target) activeHoverTab = null
      onLiquidPointerLeave(target)
    }

    const handlePointerDown = (e: PointerEvent) => {
      const target = findTabTarget(e.target)
      if (!target) return
      onLiquidPointerDown(target, e.clientX, e.clientY)
    }

    const handleClick = (e: MouseEvent) => {
      const target = findTabTarget(e.target)
      if (!target) return
      window.requestAnimationFrame(() => {
        syncDashboardTabs()
      })
    }

    const initTimer = window.setTimeout(() => {
      syncDashboardTabs()
    }, 20)

    const observer = new MutationObserver(() => {
      syncDashboardTabs()
    })
    const dashRoot = document.querySelector('.dashboard-layout')
    if (dashRoot) {
      observer.observe(dashRoot, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class'],
      })
    }

    document.addEventListener('pointerover', handlePointerOver, { passive: true })
    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerout', handlePointerOut, { passive: true })
    document.addEventListener('pointerdown', handlePointerDown, { passive: true })
    document.addEventListener('click', handleClick, { passive: true })

    return () => {
      window.clearTimeout(initTimer)
      observer.disconnect()
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerout', handlePointerOut)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('click', handleClick)
    }
  }, [route])

  return null
}
