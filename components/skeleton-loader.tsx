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
      className={`skeleton-shimmer ${className}`.trim()}
      style={{
        display: 'block',
        width,
        height,
        borderRadius,
        flexShrink: 0,
        ...style,
      }}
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
            <div key={colIdx} style={{ flex: colIdx === 0 ? 1.4 : 1, minWidth: 0 }}>
              <Skeleton
                width={colIdx === 0 ? '72%' : colIdx === columns - 1 ? '48px' : '64%'}
                height={14}
                borderRadius={6}
              />
              {colIdx === 0 && (
                <Skeleton width="46%" height={11} borderRadius={4} style={{ marginTop: 6 }} />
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <Skeleton width={40} height={40} borderRadius={10} />
            <Skeleton width={68} height={22} borderRadius={999} />
          </div>
          <Skeleton width="62%" height={16} borderRadius={6} style={{ marginTop: 16 }} />
          <Skeleton width="88%" height={12} borderRadius={4} style={{ marginTop: 8 }} />
          <Skeleton width="52%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
          <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 14 }}>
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
      className="skeleton-cards-grid"
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))` }}
      role="status"
      aria-label="Loading metrics"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card" style={{ padding: '16px 18px' }}>
          <Skeleton width="55%" height={12} borderRadius={4} />
          <Skeleton width="45%" height={26} borderRadius={6} style={{ marginTop: 12 }} />
          <Skeleton width="70%" height={11} borderRadius={4} style={{ marginTop: 10 }} />
        </div>
      ))}
    </div>
  )
}

export function DetailPageSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} role="status" aria-label="Loading details">
      <div className="skeleton-card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <Skeleton width={120} height={11} borderRadius={4} />
            <Skeleton width="48%" height={22} borderRadius={6} style={{ marginTop: 10 }} />
            <Skeleton width="65%" height={13} borderRadius={4} style={{ marginTop: 8 }} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Skeleton width={96} height={34} borderRadius={8} />
            <Skeleton width={110} height={34} borderRadius={8} />
          </div>
        </div>
      </div>
      <MetricsRowSkeleton count={4} />
      <div className="skeleton-card" style={{ padding: '20px 24px' }}>
        <Skeleton width="30%" height={16} borderRadius={6} />
        <Skeleton width="100%" height={160} borderRadius={10} style={{ marginTop: 14 }} />
      </div>
    </div>
  )
}

export function ProfileSettingsSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} role="status" aria-label="Loading profile">
      <div className="skeleton-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Skeleton width={72} height={72} borderRadius="50%" />
            <div>
              <Skeleton width={120} height={15} borderRadius={5} />
              <Skeleton width={190} height={12} borderRadius={4} style={{ marginTop: 8 }} />
            </div>
          </div>
          <Skeleton width={124} height={34} borderRadius={8} />
        </div>
      </div>
      <div className="settings-readonly-grid">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="skeleton-card" style={{ padding: '12px 14px' }}>
            <Skeleton width="40%" height={12} borderRadius={4} />
            <Skeleton width="72%" height={15} borderRadius={5} style={{ marginTop: 8 }} />
          </div>
        ))}
      </div>
    </div>
  )
}
