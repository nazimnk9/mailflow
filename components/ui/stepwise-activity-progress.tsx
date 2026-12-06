'use client'

import { CheckCircle2, Clock, Send, AlertTriangle, XCircle } from '@/components/solar-icons'
import { cn } from '@/lib/utils'

export type StepState = 'completed' | 'active' | 'pending' | 'warning' | 'error'

export interface ActivityStepItem {
  id: 'queued' | 'sent' | 'delivered'
  label: string
  subtitle?: string
  timestamp?: string | null
  state: StepState
}

export interface StepwiseActivityProps {
  title: string
  subtitle?: string
  steps: [ActivityStepItem, ActivityStepItem, ActivityStepItem]
  queuedToSentDuration: string | null
  sentToDeliveredDuration: string | null
  queuedToDeliveredDuration?: string | null
  progressPercent: number
  progressTone?: 'emerald' | 'blue' | 'amber' | 'red'
  layout?: 'horizontal' | 'compact'
  children?: React.ReactNode
  className?: string
}

export function formatDurationBetween(
  startIso?: string | null,
  endIso?: string | null
): string | null {
  if (!startIso || !endIso) return null
  const startMs = new Date(startIso).getTime()
  const endMs = new Date(endIso).getTime()
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return null
  const diff = endMs - startMs
  if (diff < 0) return null
  if (diff < 1000) return `${diff}ms`
  const totalSeconds = diff / 1000
  if (totalSeconds < 60) {
    return `${totalSeconds < 10 ? totalSeconds.toFixed(1) : Math.round(totalSeconds)}s`
  }
  const mins = Math.floor(totalSeconds / 60)
  const secs = Math.round(totalSeconds % 60)
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`
  const hours = Math.floor(mins / 60)
  const remMins = mins % 60
  if (hours < 24) return remMins > 0 ? `${hours}h ${remMins}m` : `${hours}h`
  const days = Math.floor(hours / 24)
  const remHours = hours % 24
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`
}

export function formatStepTime(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

const TRACK_TONE_CLASSES: Record<NonNullable<StepwiseActivityProps['progressTone']>, string> = {
  emerald: 'bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500',
  blue: 'bg-gradient-to-r from-sky-500 to-blue-600',
  amber: 'bg-gradient-to-r from-amber-400 to-amber-500',
  red: 'bg-gradient-to-r from-sky-500 via-amber-500 to-rose-500',
}

function getNodeClasses(state: StepState): string {
  switch (state) {
    case 'completed':
      return 'bg-emerald-500 text-white border-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.16)]'
    case 'active':
      return 'bg-blue-600 text-white border-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.18)]'
    case 'warning':
      return 'bg-amber-500 text-white border-amber-500 shadow-[0_0_0_4px_rgba(245,158,11,0.18)]'
    case 'error':
      return 'bg-rose-500 text-white border-rose-500 shadow-[0_0_0_4px_rgba(244,63,94,0.18)]'
    default:
      return 'bg-[#ffffff] dark:bg-[#0f172a] text-[#94a3b8] border-[#cbd5e1] dark:border-[#475569]'
  }
}

function StepIcon({ step }: { step: ActivityStepItem }) {
  if (step.state === 'error') return <XCircle size={15} />
  if (step.state === 'warning') return <AlertTriangle size={15} />
  if (step.state === 'completed') return <CheckCircle2 size={15} />
  if (step.id === 'sent') return <Send size={14} />
  return <Clock size={14} />
}

export function StepwiseActivityProgress({
  title,
  subtitle,
  steps,
  queuedToSentDuration,
  sentToDeliveredDuration,
  queuedToDeliveredDuration,
  progressPercent,
  progressTone = 'blue',
  layout = 'horizontal',
  children,
  className,
}: StepwiseActivityProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progressPercent)))

  return (
    <div
      className={cn(
        'p-4 rounded-[12px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569]',
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-[14px] font-semibold m-0 text-[#0f172a] dark:text-[#f8fafc]">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[12px] mt-0.5 mb-0 text-[#64748b] dark:text-[#94a3b8]">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {queuedToDeliveredDuration && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#1d4ed8] dark:text-[#93c5fd] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)]">
              <Clock size={12} />
              Total: {queuedToDeliveredDuration}
            </span>
          )}
          <span className="font-mono text-[12px] font-semibold px-2 py-0.5 rounded-[6px] bg-[#ffffff] dark:bg-[#111827] text-[#0f172a] dark:text-[#f8fafc] border border-solid border-[#e2e8f0] dark:border-[#475569]">
            {clamped}%
          </span>
        </div>
      </div>

      {/* Step-wise Progress Track + Duration Badges */}
      <div className="relative">
        {/* Continuous Background Bar */}
        <div
          className="h-2 w-full rounded-full bg-[#e2e8f0] dark:bg-[#1e293b] overflow-hidden mb-4"
          role="progressbar"
          aria-label={title}
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500 ease-out',
              TRACK_TONE_CLASSES[progressTone]
            )}
            style={{ width: `${clamped}%` }}
          />
        </div>

        {/* 3 Steps with Transition Duration Pills */}
        {layout === 'compact' ? (
          <div className="flex flex-col gap-0">
            {steps.map((step, index) => {
              const nextDuration =
                index === 0
                  ? queuedToSentDuration
                  : index === 1
                    ? sentToDeliveredDuration
                    : null
              const isLast = index === steps.length - 1

              return (
                <div key={step.id} className="relative flex flex-col">
                  <div className="flex items-start gap-3 p-2.5 rounded-[10px] bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569]">
                    <span
                      className={cn(
                        'w-7 h-7 rounded-full border border-solid inline-flex items-center justify-center shrink-0 mt-0.5 transition-all',
                        getNodeClasses(step.state)
                      )}
                    >
                      <StepIcon step={step} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <strong className="text-[13px] font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                          {step.label}
                        </strong>
                        <span className="text-[11px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                          {formatStepTime(step.timestamp)}
                        </span>
                      </div>
                      {step.subtitle && (
                        <div className="text-[12px] text-[#475569] dark:text-[#cbd5e1] mt-0.5 break-words">
                          {step.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  {!isLast && (
                    <div className="flex items-center gap-2 pl-6 py-1.5">
                      <span className="w-[2px] h-4 bg-[#cbd5e1] dark:bg-[#475569] rounded-full" />
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-[#ffffff] dark:bg-[#111827] text-[#334155] dark:text-[#cbd5e1] border border-solid border-[#e2e8f0] dark:border-[#475569]">
                        <Clock size={10} className="text-[#64748b] dark:text-[#94a3b8]" />
                        {index === 0 ? 'Queued → Sent:' : `Sent → ${steps[2].label}:`}{' '}
                        <strong className="font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                          {nextDuration ?? 'Pending'}
                        </strong>
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
            {steps.map((step, index) => {
              const nextDuration =
                index === 0
                  ? queuedToSentDuration
                  : index === 1
                    ? sentToDeliveredDuration
                    : null

              return (
                <div key={step.id} className="relative flex flex-col min-w-0">
                  <div className="flex items-start gap-2.5 p-3 rounded-[10px] bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] h-full min-w-0">
                    <span
                      className={cn(
                        'w-7 h-7 rounded-full border border-solid inline-flex items-center justify-center shrink-0 mt-0.5 transition-all',
                        getNodeClasses(step.state)
                      )}
                    >
                      <StepIcon step={step} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <strong className="text-[13px] font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                          {step.label}
                        </strong>
                        {nextDuration !== null && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[5px] text-[11px] font-mono bg-[#f1f5f9] dark:bg-[#1e293b] text-[#334155] dark:text-[#cbd5e1] shrink-0">
                            → {nextDuration}
                          </span>
                        )}
                      </div>
                      {step.subtitle && (
                        <div className="text-[12px] text-[#475569] dark:text-[#cbd5e1] mt-0.5 break-words">
                          {step.subtitle}
                        </div>
                      )}
                      <div className="text-[11px] font-mono text-[#64748b] dark:text-[#94a3b8] mt-1">
                        {formatStepTime(step.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Optional breakdown bars */}
      {children && <div className="mt-4 pt-3.5 border-t border-solid border-[#e2e8f0] dark:border-[#334155]">{children}</div>}
    </div>
  )
}
