'use client'

import type { CSSProperties } from 'react'

export function Skeleton({
  width = '100%',
  height = 14,
  borderRadius = 6,
  className = '',
  style,
}: {
  width?: number | string
  height?: number | string
  borderRadius?: number | string
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      aria-hidden="true"
      className={`${`skeleton-shimmer ${className}`.trim()} block shrink-0`}
      style={{ width, height, borderRadius, ...style }}
    />
  )
}

export function TableSkeleton({
  rows = 6,
  columns = 5,
  showHeader = true,
}: {
  rows?: number
  columns?: number
  showHeader?: boolean
}) {
  const widths = ['28%', '22%', '16%', '18%', '12%', '14%']
  return (
    <div className="skeleton-table-wrap" role="status" aria-label="Loading data">
      {showHeader && (
        <div className="skeleton-table-head">
          {Array.from({ length: columns }).map((_, idx) => (
            <Skeleton
              key={idx}
              width={widths[idx % widths.length]}
              height={11}
              borderRadius={4}
            />
          ))}
        </div>
      )}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="skeleton-table-row">
          {Array.from({ length: columns }).map((_, colIdx) => (
            <div key={colIdx} className={`min-w-0 ${(colIdx === 0) ? "flex-[1.4]" : "flex-1"}`} >
              <Skeleton
                width={colIdx === 0 ? '72%' : colIdx === columns - 1 ? '48px' : '64%'}
                height={14}
                borderRadius={6}
              />
              {colIdx === 0 && (
                <Skeleton width="46%" height={11} borderRadius={4} className="mt-1.5" />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardsGridSkeleton({
  count = 6,
  columns = 3,
  cardHeight = 170,
}: {
  count?: number
  columns?: number
  cardHeight?: number
}) {
  return (
    <div
      className="skeleton-cards-grid"
      style={{
        gridTemplateColumns: `repeat(auto-fill, minmax(${columns === 2 ? '300px' : '240px'}, 1fr))`,
      }}
      role="status"
      aria-label="Loading items"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card" style={{ minHeight: cardHeight }}>
          <div className="flex items-center justify-between gap-3">
            <Skeleton width={40} height={40} borderRadius={10} />
            <Skeleton width={68} height={22} borderRadius={999} />
          </div>
          <Skeleton width="62%" height={16} borderRadius={6} className="mt-4" />
          <Skeleton width="88%" height={12} borderRadius={4} className="mt-2" />
          <Skeleton width="52%" height={12} borderRadius={4} className="mt-1.5" />
          <div className="flex gap-2 mt-auto pt-3.5">
            <Skeleton width="48%" height={30} borderRadius={7} />
            <Skeleton width="48%" height={30} borderRadius={7} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function MetricsRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="skeleton-cards-grid grid-cols-[repeat(auto-fit,_minmax(180px,_1fr))]"
      
      role="status"
      aria-label="Loading metrics"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card py-4 px-[18px]" >
          <Skeleton width="55%" height={12} borderRadius={4} />
          <Skeleton width="45%" height={26} borderRadius={6} className="mt-3" />
          <Skeleton width="70%" height={11} borderRadius={4} className="mt-2.5" />
        </div>
      ))}
    </div>
  )
}

export function DetailPageSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Loading details">
      <div className="skeleton-card py-5 px-6" >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-[220px]">
            <Skeleton width={120} height={11} borderRadius={4} />
            <Skeleton width="48%" height={22} borderRadius={6} className="mt-2.5" />
            <Skeleton width="65%" height={13} borderRadius={4} className="mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton width={96} height={34} borderRadius={8} />
            <Skeleton width={110} height={34} borderRadius={8} />
          </div>
        </div>
      </div>
      <MetricsRowSkeleton count={4} />
      <div className="skeleton-card py-5 px-6" >
        <Skeleton width="30%" height={16} borderRadius={6} />
        <Skeleton width="100%" height={160} borderRadius={10} className="mt-3.5" />
      </div>
    </div>
  )
}

export function ProfileSettingsSkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-label="Loading profile">
      <div className="skeleton-card p-4" >
        <div className="flex items-center justify-between gap-3.5 flex-wrap">
          <div className="flex items-center gap-3.5">
            <Skeleton width={72} height={72} borderRadius="50%" />
            <div>
              <Skeleton width={120} height={15} borderRadius={5} />
              <Skeleton width={190} height={12} borderRadius={4} className="mt-2" />
            </div>
          </div>
          <Skeleton width={124} height={34} borderRadius={8} />
        </div>
      </div>
      <div className="settings-readonly-grid">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="skeleton-card py-3 px-3.5" >
            <Skeleton width="40%" height={12} borderRadius={4} />
            <Skeleton width="72%" height={15} borderRadius={5} className="mt-2" />
          </div>
        ))}
      </div>
    </div>
  )
}
