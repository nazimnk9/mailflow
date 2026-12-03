'use client'

import { useEffect } from 'react'

export function AnimatedScrollbar() {
  useEffect(() => {
    let timer = 0

    const handleAnyScroll = () => {
      const root = document.documentElement
      if (!root.classList.contains('is-scrolling')) {
        root.classList.add('is-scrolling')
      }
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        root.classList.remove('is-scrolling')
      }, 650)
    }

    window.addEventListener('scroll', handleAnyScroll, { passive: true, capture: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', handleAnyScroll, true)
    }
  }, [])

  return null
}
