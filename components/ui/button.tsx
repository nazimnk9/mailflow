'use client'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import type { LiquidVariant } from '@/lib/liquid-button-engine'

const buttonVariants = cva(
  "liquid-btn group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'button button-primary liquid-btn-primary',
        outline: 'button button-secondary liquid-btn-outline',
        secondary: 'button button-secondary liquid-btn-secondary',
        ghost: 'button liquid-btn-ghost',
        destructive: 'button button-danger liquid-btn-danger',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default:
          'h-9 gap-1.5 px-3.5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5',
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        sm: "button-sm h-8 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'button-large h-10 gap-1.5 px-4',
        icon: 'size-9',
        'icon-xs': "size-6 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8 rounded-[min(var(--radius-md),12px)]',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function mapToLiquidVariant(variant: VariantProps<typeof buttonVariants>['variant']): LiquidVariant {
  if (variant === 'destructive') return 'danger'
  if (variant === 'outline') return 'outline'
  if (variant === 'secondary') return 'secondary'
  if (variant === 'ghost' || variant === 'link') return 'ghost'
  return 'primary'
}

function Button({
  className,
  variant = 'default',
  size = 'default',
  children,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-liquid-variant={mapToLiquidVariant(variant)}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      <canvas className="liquid-btn-canvas" aria-hidden="true" />
      <span className="liquid-btn-content">{children}</span>
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export { LiquidButton } from '@/components/ui/liquid-button'
