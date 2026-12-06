import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const surfaceCardVariants = cva(
  'rounded-[10px] border border-solid transition-colors duration-150',
  {
    variants: {
      variant: {
        default:
          'bg-[#ffffff] dark:bg-[#111827] border-[#e2e8f0] dark:border-[#475569] text-[#0f172a] dark:text-[#f8fafc]',
        subtle:
          'bg-[#f8fafc] dark:bg-[#0f172a] border-[#e2e8f0] dark:border-[#475569] text-[#0f172a] dark:text-[#f8fafc]',
        info:
          'bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)] text-[#1e40af] dark:text-[#93c5fd]',
        success:
          'bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)] border-[#bbf7d0] dark:border-[rgba(16,185,129,0.35)] text-[#15803d] dark:text-[#6ee7b7]',
        warning:
          'bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] border-[#fde68a] dark:border-[rgba(245,158,11,0.35)] text-[#92400e] dark:text-[#fbbf24]',
        danger:
          'bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#b91c1c] dark:text-[#fca5a5]',
      },
      padding: {
        none: 'p-0',
        sm: 'p-3',
        md: 'p-4',
        lg: 'p-6',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'md',
    },
  }
)

export interface SurfaceCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof surfaceCardVariants> {}

export function SurfaceCard({
  className,
  variant,
  padding,
  ...props
}: SurfaceCardProps) {
  return (
    <div
      className={cn(surfaceCardVariants({ variant, padding }), className)}
      {...props}
    />
  )
}
