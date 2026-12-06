'use client'

import { cn } from '@/lib/utils'

export interface ActivityProgressItem {
  id: string
  label: string
  count: number
  percent: number
  tone: 'emerald' | 'blue' | 'violet' | 'amber' | 'red' | 'slate'
  hint?: string
}

const BAR_TONE_CLASS: Record<ActivityProgressItem['tone'], string> = {
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  blue: 'bg-blue-600 dark:bg-sky-400',
  violet: 'bg-violet-600 dark:bg-violet-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  red: 'bg-rose-500 dark:bg-rose-400',
  slate: 'bg-slate-400 dark:bg-slate-500',
}

const DOT_TONE_CLASS: Record<ActivityProgressItem['tone'], string> = {
  emerald: 'bg-emerald-500',
  blue: 'bg-blue-600 dark:bg-sky-400',
  violet: 'bg-violet-600 dark:bg-violet-400',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
  slate: 'bg-slate-400',
}

interface ActivityProgressBarListProps {
  items: ActivityProgressItem[]
  className?: string
}

export function ActivityProgressBarList({ items, className }: ActivityProgressBarListProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {items.map((item) => {
        const clamped = Math.max(0, Math.min(100, Math.round(item.percent)))
        return (
          <div key={item.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="inline-flex items-center gap-2 font-medium text-[#0f172a] dark:text-[#f8fafc]">
                <span className={cn('w-2 h-2 rounded-full shrink-0', DOT_TONE_CLASS[item.tone])} />
                <span>{item.label}</span>
                {item.hint && (
                  <span className="text-[11.5px] font-normal text-[#64748b] dark:text-[#94a3b8]">
                    {item.hint}
                  </span>
                )}
              </span>
              <span className="font-mono text-[12px] text-[#475569] dark:text-[#cbd5e1] tabular-nums">
                {item.count.toLocaleString()} ({clamped}%)
              </span>
            </div>
            <div
              className="w-full h-2 rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] overflow-hidden"
              role="progressbar"
              aria-label={item.label}
              aria-valuenow={clamped}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500 ease-out',
                  BAR_TONE_CLASS[item.tone]
                )}
                style={{ width: `${clamped}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
