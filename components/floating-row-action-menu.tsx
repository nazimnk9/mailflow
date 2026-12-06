'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export interface FloatingRowActionMenuProps {
  isOpen: boolean
  anchorRect: DOMRect | null
  onClose: () => void
  children: React.ReactNode
  minWidth?: string | number
  className?: string
}

export function FloatingRowActionMenu({
  isOpen,
  anchorRect,
  onClose,
  children,
  minWidth = '180px',
  className = '',
}: FloatingRowActionMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (menuRef.current && target && !menuRef.current.contains(target)) {
        // If clicking on a trigger button that opened it, let the trigger handler handle toggling
        if (target.closest('.row-action-trigger') || target.closest('.row-action-cell > button')) {
          return
        }
        onClose()
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    const handleScrollOrResize = () => {
      onClose()
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScrollOrResize, true)
    window.addEventListener('resize', handleScrollOrResize)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScrollOrResize, true)
      window.removeEventListener('resize', handleScrollOrResize)
    }
  }, [isOpen, onClose])

  if (!mounted || !isOpen || !anchorRect || typeof document === 'undefined') {
    return null
  }

  // Calculate viewport boundaries and open direction
  const spaceBelow = window.innerHeight - anchorRect.bottom
  const spaceAbove = anchorRect.top
  // Flip upwards if space below is less than 185px and there's more room above
  const openUp = spaceBelow < 185 && spaceAbove > spaceBelow

  const top = openUp ? undefined : Math.max(8, anchorRect.bottom + 4)
  const bottom = openUp ? Math.max(8, window.innerHeight - anchorRect.top + 4) : undefined
  const right = Math.max(8, window.innerWidth - anchorRect.right)

  return createPortal(
    <div
      ref={menuRef}
      className={`${`row-action-menu floating-portal ${openUp ? 'open-up' : ''} ${className}`.trim()} fixed z-[999999] flex flex-col w-[max-content] max-w-[calc(100vw_-_24px)] p-1.5 border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[9px] bg-[#ffffff] dark:bg-[#111827] shadow-[0_12px_30px_-4px_rgba(15,_23,_42,_0.22),_0_6px_14px_-3px_rgba(15,_23,_42,_0.12)]`}
      data-placement={openUp ? 'top' : 'bottom'}
      role="menu"
      aria-orientation="vertical"
      onClick={(e) => e.stopPropagation()}
      style={{ top: top !== undefined ? `${top}px` : undefined, bottom: bottom !== undefined ? `${bottom}px` : undefined, right: `${right}px`, minWidth: typeof minWidth === 'number' ? `${minWidth}px` : minWidth, animation: 'fadeInRowMenu 0.12s ease-out', transformOrigin: openUp ? 'bottom right' : 'top right' }}
    >
      {children}
    </div>,
    document.body
  )
}

export function RowActionMenuItem({
  icon: Icon,
  label,
  onClick,
  isDanger = false,
  disabled = false,
}: {
  icon?: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>
  label: string
  onClick: () => void
  isDanger?: boolean
  disabled?: boolean
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      type="button"
      className={`${`${`row-action-menu-item ${isDanger ? 'row-action-danger' : ''}`} flex items-center gap-2.5 w-full py-2 px-3 border-0 rounded-[6px] text-[13.5px] font-medium text-left whitespace-nowrap select-none`} transition-colors duration-150 ${(disabled) ? "cursor-not-allowed" : "cursor-pointer"} ${(disabled) ? "opacity-[0.5]" : "opacity-[1]"}`}
      role="menuitem"
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (disabled) return
        onClick()
      }}
      style={{ backgroundColor: hovered && !disabled
          ? isDanger
            ? '#fef2f2'
            : '#eff6ff'
          : '#ffffff', color: isDanger
          ? hovered
            ? '#b91c1c'
            : '#dc2626'
          : hovered
          ? '#1d4ed8'
          : '#334155' }}
    >
      {Icon && (
        <Icon
          size={15}
          className="row-action-icon shrink-0 transition-colors duration-150"
          style={{ color: isDanger
              ? hovered
                ? '#b91c1c'
                : '#ef4444'
              : hovered
              ? '#2563eb'
              : '#64748b' }}
        />
      )}
      <span>{label}</span>
    </button>
  )
}

export function RowActionDivider() {
  return (
    <div
      className="row-action-divider h-[1px] my-1 mx-0.5 bg-[#e2e8f0] dark:bg-[#1e293b] border-0"
      role="separator"
      
    />
  )
}
