'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  Globe2,
  Loader2,
  Mail,
  Package,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from '@/components/solar-icons'
import { StatusBadge } from '@/components/status-badge'
import { CardsGridSkeleton, Skeleton, TableSkeleton } from '@/components/skeleton-loader'
import { TablePagination } from '@/components/table-pagination'
import { formatApiErrorMessage } from '@/lib/api-client'
import type { PackageItem, PackageRequestItem } from '@/lib/api/packages'
import {
  useCancelPackageRequestMutation,
  usePackageRequestsQuery,
  usePackagesQuery,
  useRequestPackageMutation,
  useSubscriptionQuery,
} from '@/lib/hooks/use-packages-query'
import { DedicatedIpPanel } from '@/components/packages/dedicated-ip-panel'

function formatPrice(price: number): string {
  if (!price || price <= 0) return 'Free'
  return `৳${price.toLocaleString()}`
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

export function PackagesManagement({
  onAction,
}: {
  route?: string
  onAction: (message: string) => void
}) {
  // Modals state
  const [requestTarget, setRequestTarget] = useState<PackageItem | null>(null)
  const [requestNote, setRequestNote] = useState('')
  const [requestFormError, setRequestFormError] = useState<string | null>(null)

  const [cancelTarget, setCancelTarget] = useState<PackageRequestItem | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)

  // Pagination for request history table
  const [historyPagination, setHistoryPagination] = useState({ pageIndex: 0, pageSize: 10 })

  // Queries
  const {
    data: packagesRes,
    isLoading: packagesLoading,
    isFetching: packagesFetching,
    isError: packagesIsError,
    error: packagesError,
    refetch: refetchPackages,
  } = usePackagesQuery()

  const {
    data: subscriptionRes,
    isLoading: subscriptionLoading,
    isFetching: subscriptionFetching,
    isError: subscriptionIsError,
    error: subscriptionError,
    refetch: refetchSubscription,
  } = useSubscriptionQuery()

  const {
    data: requestsRes,
    isLoading: requestsLoading,
    isFetching: requestsFetching,
    refetch: refetchRequests,
  } = usePackageRequestsQuery()

  // Mutations
  const requestPackageMutation = useRequestPackageMutation()
  const cancelRequestMutation = useCancelPackageRequestMutation()

  const packagesList: PackageItem[] = useMemo(() => {
    return Array.isArray(packagesRes?.data) ? packagesRes.data : []
  }, [packagesRes])

  const subscription = subscriptionRes?.data
  const currentPackage = subscription?.package || null
  const domainsUsed = typeof subscription?.domains_used === 'number' ? subscription.domains_used : 0
  const pendingRequest = subscription?.pending_request || null

  const requestsList: PackageRequestItem[] = useMemo(() => {
    return Array.isArray(requestsRes?.data) ? requestsRes.data : []
  }, [requestsRes])

  const paginatedRequests = useMemo(() => {
    const start = historyPagination.pageIndex * historyPagination.pageSize
    return requestsList.slice(start, start + historyPagination.pageSize)
  }, [requestsList, historyPagination])

  const isRefreshing = packagesFetching || subscriptionFetching || requestsFetching
  const isInitialLoading = packagesLoading || subscriptionLoading

  const domainLimit = currentPackage?.domain_limit || 1
  const domainUsagePct = Math.min(100, Math.round((domainsUsed / Math.max(1, domainLimit)) * 100))

  // Close modals on Escape
  useEffect(() => {
    if (!requestTarget && !cancelTarget) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (requestTarget && !requestPackageMutation.isPending) setRequestTarget(null)
        if (cancelTarget && !cancelRequestMutation.isPending) setCancelTarget(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [
    requestTarget,
    cancelTarget,
    requestPackageMutation.isPending,
    cancelRequestMutation.isPending,
  ])

  const handleRefreshAll = () => {
    refetchPackages()
    refetchSubscription()
    refetchRequests()
    onAction('Packages and subscription status refreshed.')
  }

  const handleOpenRequestModal = (pkg: PackageItem) => {
    setRequestTarget(pkg)
    setRequestNote('')
    setRequestFormError(null)
  }

  const handleSubmitRequestPackage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requestTarget) return
    setRequestFormError(null)

    try {
      const res = await requestPackageMutation.mutateAsync({
        package: requestTarget.id,
        note: requestNote.trim() || undefined,
      })
      setRequestTarget(null)
      onAction(
        res?.message || "Request sent. We'll switch your package once it's approved."
      )
    } catch (err: any) {
      setRequestFormError(
        formatApiErrorMessage(err, 'Failed to submit package request. Please try again.')
      )
    }
  }

  const handleConfirmCancelRequest = async () => {
    if (!cancelTarget) return
    setCancelError(null)

    try {
      const res = await cancelRequestMutation.mutateAsync(cancelTarget.id)
      setCancelTarget(null)
      onAction(res?.message || 'Request cancelled.')
    } catch (err: any) {
      setCancelError(formatApiErrorMessage(err, 'Failed to cancel package request.'))
    }
  }

  return (
    <>
      {/* Page Heading Row */}
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            BILLING &amp; QUOTA <span>/</span> PACKAGES &amp; PLANS
          </div>
          <h1>Packages &amp; Plans</h1>
          <p>
            Monitor your active sending quota, compare available plans, and request package
            upgrades.
          </p>
        </div>

        <div className="page-heading-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={handleRefreshAll}
            disabled={isRefreshing}
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>
          <Link href="/app/domains" className="button button-secondary">
            <Globe2 size={14} />
            <span>Manage domains</span>
          </Link>
        </div>
      </div>

      {/* API Error Alert */}
      {(packagesIsError || subscriptionIsError) && (
        <div className="transactional-error-banner mb-4"  role="alert">
          <AlertCircle size={18} />
          <div className="error-body">
            <strong>Could not load package details:</strong>
            <p>
              {formatApiErrorMessage(
                packagesError || subscriptionError,
                'Failed to fetch subscription and packages from server.'
              )}
            </p>
          </div>
          <button
            type="button"
            className="button button-secondary button-sm"
            onClick={handleRefreshAll}
          >
            Retry
          </button>
        </div>
      )}

      {isInitialLoading ? (
        <div className="flex flex-col gap-[18px]">
          <div className="skeleton-card py-5 px-6" >
            <Skeleton width="32%" height={18} borderRadius={6} />
            <Skeleton width="55%" height={13} borderRadius={4} className="mt-2" />
            <Skeleton width="100%" height={12} borderRadius={999} className="mt-4" />
          </div>
          <CardsGridSkeleton count={3} columns={3} cardHeight={240} />
        </div>
      ) : (
        <>
          {/* ================================================================ */}
          {/* ACTIVE SUBSCRIPTION & QUOTA OVERVIEW CARD                        */}
          {/* ================================================================ */}
          {currentPackage && (
            <section
              className="dashboard-panel active-subscription-card py-[22px] px-6 mb-[18px] bg-[linear-gradient(135deg,_rgba(239,_246,_255,_0.75)_0%,_rgba(255,_255,_255,_1)_60%)] border border-solid border-[#dbeafe] dark:border-[rgba(59,130,246,0.35)]"
              
            >
              <div
                className="flex flex-wrap items-start justify-between gap-[18px]"
              >
                <div className="flex gap-3.5 items-start">
                  <div
                    className="w-11 h-11 rounded-[11px] bg-[#1374f8] text-[#ffffff] grid place-items-center shrink-0 shadow-[0_4px_12px_rgba(19,_116,_248,_0.25)]"
                  >
                    <Package size={21} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[11px] font-[750] tracking-[0.06em] uppercase text-[#1d4ed8] dark:text-[#93c5fd]"
                      >
                        ACTIVE SUBSCRIPTION
                      </span>
                      <StatusBadge status="Active" />
                    </div>
                    <h2 className="mt-1 mx-0 mb-1 text-[22px] text-[#0f172a] dark:text-[#f8fafc] font-[750]">
                      {currentPackage.name} Plan{' '}
                      <span className="text-[15px] font-semibold text-[#64748b] dark:text-[#94a3b8]">
                        · {formatPrice(currentPackage.price)}
                        {currentPackage.price > 0 ? '/mo' : ''}
                      </span>
                    </h2>
                    <div className="flex flex-wrap gap-3 mt-1.5">
                      {Array.isArray(currentPackage.features) &&
                        currentPackage.features.map((feat) => (
                          <span
                            key={feat}
                            className="inline-flex items-center gap-[5px] text-[12.5px] text-[#334155] dark:text-[#cbd5e1] font-medium"
                          >
                            <CheckCircle2 size={13} className="text-[#10b981]" />
                            {feat}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Quota Stats */}
                <div
                  className="grid grid-cols-[repeat(auto-fit,_minmax(190px,_1fr))] gap-3 min-w-[min(420px,_100%)]"
                >
                  <div
                    className="py-3 px-3.5 bg-[#ffffff] dark:bg-[#111827] rounded-[10px] border border-solid border-[#e2e8f0] dark:border-[#475569]"
                  >
                    <div
                      className="flex items-center justify-between text-[12px] text-[#64748b] dark:text-[#94a3b8] mb-1.5"
                    >
                      <span className="inline-flex items-center gap-[5px]">
                        <Globe2 size={13} /> Sending Domains
                      </span>
                      <strong className="text-[#0f172a] dark:text-[#f8fafc]">
                        {domainsUsed} / {currentPackage.domain_limit}
                      </strong>
                    </div>
                    <div
                      className="active-subscription-track h-1.5 rounded-full bg-[#f1f5f9] dark:bg-[#0f172a] overflow-hidden"
                      
                    >
                      <div
                        className="h-full rounded-full transition-all duration-150" style={{ width: `${domainUsagePct}%`, backgroundColor:
                            domainUsagePct >= 100
                              ? '#ef4444'
                              : domainUsagePct >= 75
                              ? '#f59e0b'
                              : '#1374f8' }}
                      />
                    </div>
                  </div>

                  <div
                    className="py-3 px-3.5 bg-[#ffffff] dark:bg-[#111827] rounded-[10px] border border-solid border-[#e2e8f0] dark:border-[#475569]"
                  >
                    <div
                      className="flex items-center justify-between text-[12px] text-[#64748b] dark:text-[#94a3b8] mb-1"
                    >
                      <span className="inline-flex items-center gap-[5px]">
                        <Mail size={13} /> Monthly Email Quota
                      </span>
                    </div>
                    <strong className="text-[18px] text-[#0f172a] dark:text-[#f8fafc]">
                      {currentPackage.monthly_emails.toLocaleString()}
                    </strong>
                    <small className="block text-[11.5px] text-[#64748b] dark:text-[#94a3b8]">
                      emails / month
                    </small>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================================================================ */}
          {/* PENDING UPGRADE REQUEST BANNER                                   */}
          {/* ================================================================ */}
          {pendingRequest && (
            <section
              className="flex flex-wrap items-center justify-between gap-3.5 py-3.5 px-[18px] mb-5 bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] border border-solid border-[#fde68a] dark:border-[rgba(245,158,11,0.35)] rounded-[11px] text-[#92400e] dark:text-[#fbbf24]"
            >
              <div className="flex items-start gap-[11px]">
                <Clock3 size={19} className="text-[#d97706] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[14px] font-bold text-[#78350f] dark:text-[#fbbf24]">
                    Pending switch to {pendingRequest.package?.name} Plan (
                    {formatPrice(pendingRequest.package?.price || 0)}
                    {(pendingRequest.package?.price || 0) > 0 ? '/mo' : ''})
                  </div>
                  <div className="text-[12.5px] mt-0.5 text-[#92400e] dark:text-[#fbbf24]">
                    Submitted on {formatDateTime(pendingRequest.created_at)}
                    {pendingRequest.note ? ` · Note: “${pendingRequest.note}”` : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="button button-secondary text-[#b91c1c] dark:text-[#fca5a5] border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] bg-[#ffffff] dark:bg-[#111827]"
                
                onClick={() => {
                  setCancelError(null)
                  setCancelTarget(pendingRequest)
                }}
              >
                <XCircle size={14} />
                <span>Cancel request</span>
              </button>
            </section>
          )}

          {/* ================================================================ */}
          {/* DEDICATED IP MANAGEMENT PANEL                                    */}
          {/* ================================================================ */}
          <DedicatedIpPanel
            packageAllowsDedicatedIp={Boolean(currentPackage?.dedicated_ip)}
            onAction={onAction}
          />

          {/* ================================================================ */}
          {/* AVAILABLE PACKAGES GRID                                          */}
          {/* ================================================================ */}
          <section className="mb-6">
            <div className="mb-3">
              <h2 className="m-0 text-[18px] font-bold text-[#0f172a] dark:text-[#f8fafc]">
                Available Packages
              </h2>
              <p className="mt-[3px] mx-0 mb-0 text-[13.5px] text-[#64748b] dark:text-[#94a3b8]">
                Choose the plan that fits your sending volume and domain requirements.
              </p>
            </div>

            {packagesList.length === 0 ? (
              <div
                className="dashboard-panel py-10 px-5 text-center text-[#64748b] dark:text-[#94a3b8]"
                
              >
                No packages available at the moment.
              </div>
            ) : (
              <div
                className="grid grid-cols-[repeat(auto-fit,_minmax(290px,_1fr))] gap-4"
              >
                {packagesList.map((pkg) => {
                  const isCurrent = currentPackage?.id === pkg.id
                  const isPendingForThis = pendingRequest?.package?.id === pkg.id
                  const hasOtherPending = Boolean(pendingRequest && !isPendingForThis)

                  return (
                    <article
                      key={pkg.id}
                      className={`flex flex-col justify-between p-[22px] rounded-[14px] bg-[#ffffff] dark:bg-[#111827] relative ${(isCurrent) ? "shadow-[0_8px_24px_rgba(19,_116,_248,_0.10)]" : "shadow-[0_2px_10px_rgba(15,_23,_42,_0.03)]"}`} style={{ border: isCurrent
                          ? '2px solid #1374f8'
                          : isPendingForThis
                          ? '2px solid #f59e0b'
                          : '1px solid #e2e8f0' }}
                    >
                      <div>
                        {/* Card Top Badges */}
                        <div
                          className="flex items-center justify-between gap-2 mb-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <CreditCard size={17} className="text-[#1374f8]" />
                            <h3 className="m-0 text-[18px] font-[750] text-[#0f172a] dark:text-[#f8fafc]">
                              {pkg.name}
                            </h3>
                          </div>

                          {isCurrent ? (
                            <span
                              className="text-[11px] font-bold py-[3px] px-[9px] rounded-full bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#1d4ed8] dark:text-[#93c5fd] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)]"
                            >
                              Current Plan
                            </span>
                          ) : isPendingForThis ? (
                            <span
                              className="text-[11px] font-bold py-[3px] px-[9px] rounded-full bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] text-[#b45309] dark:text-[#fbbf24] border border-solid border-[#fde68a] dark:border-[rgba(245,158,11,0.35)]"
                            >
                              Pending Approval
                            </span>
                          ) : pkg.is_default ? (
                            <span
                              className="text-[11px] font-semibold py-[3px] px-[9px] rounded-full bg-[#f1f5f9] dark:bg-[#0f172a] text-[#475569] dark:text-[#cbd5e1]"
                            >
                              Default
                            </span>
                          ) : (
                            <span
                              className="text-[11px] font-bold py-[3px] px-[9px] rounded-full bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)] text-[#15803d] dark:text-[#6ee7b7] border border-solid border-[#bbf7d0] dark:border-[rgba(16,185,129,0.35)]"
                            >
                              Upgrade
                            </span>
                          )}
                        </div>

                        {/* Price */}
                        <div className="mt-2.5 mx-0 mb-4 flex items-baseline gap-1">
                          <strong className="text-[30px] font-extrabold text-[#0f172a] dark:text-[#f8fafc] tracking-[-0.02em]">
                            {formatPrice(pkg.price)}
                          </strong>
                          {pkg.price > 0 && (
                            <span className="text-[13.5px] text-[#64748b] dark:text-[#94a3b8] font-medium">
                              / month
                            </span>
                          )}
                        </div>

                        {/* Limits Highlight */}
                        <div
                          className="grid grid-cols-[1fr_1fr] gap-2 py-2.5 px-3 rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] mb-4"
                        >
                          <div>
                            <small className="block text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                              Domains
                            </small>
                            <strong className="text-[14px] text-[#0f172a] dark:text-[#f8fafc]">
                              Up to {pkg.domain_limit}
                            </strong>
                          </div>
                          <div>
                            <small className="block text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                              Monthly Emails
                            </small>
                            <strong className="text-[14px] text-[#0f172a] dark:text-[#f8fafc]">
                              {pkg.monthly_emails.toLocaleString()}
                            </strong>
                          </div>
                          <div>
                            <small className="block text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                              Sending IP
                            </small>
                            <strong className="text-[14px] text-[#0f172a] dark:text-[#f8fafc]">
                              {pkg.dedicated_ip ? 'Dedicated IP' : 'Shared Pool'}
                            </strong>
                          </div>
                        </div>

                        {/* Features Checklist */}
                        <ul
                          className="p-0 mt-0 mx-0 mb-5 flex flex-col gap-2" style={{ listStyle: 'none' }}
                        >
                          {Array.isArray(pkg.features) &&
                            pkg.features.map((feature) => (
                              <li
                                key={feature}
                                className="flex items-center gap-2 text-[13.5px] text-[#334155] dark:text-[#cbd5e1]"
                              >
                                <Check size={15} className="text-[#10b981] shrink-0" />
                                <span>{feature}</span>
                              </li>
                            ))}
                        </ul>
                      </div>

                      {/* Card Action Button */}
                      {isCurrent ? (
                        <button
                          type="button"
                          className="button button-secondary w-full justify-center"
                          
                          disabled
                        >
                          <ShieldCheck size={15} />
                          <span>Current Active Plan</span>
                        </button>
                      ) : isPendingForThis && pendingRequest ? (
                        <button
                          type="button"
                          className="button button-secondary w-full justify-center text-[#b91c1c] dark:text-[#fca5a5] border-[#fecaca] dark:border-[rgba(239,68,68,0.35)]"
                          
                          onClick={() => {
                            setCancelError(null)
                            setCancelTarget(pendingRequest)
                          }}
                        >
                          <XCircle size={15} />
                          <span>Cancel Pending Request</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="button button-primary w-full justify-center"
                          
                          disabled={hasOtherPending}
                          title={
                            hasOtherPending
                              ? 'Cancel your pending request first to request another package'
                              : `Request switch to ${pkg.name}`
                          }
                          onClick={() => handleOpenRequestModal(pkg)}
                        >
                          <Sparkles size={14} />
                          <span>
                            {hasOtherPending
                              ? 'Pending Request Active'
                              : `Request ${pkg.name} Plan`}
                          </span>
                          {!hasOtherPending && <ArrowRight size={14} />}
                        </button>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* ================================================================ */}
          {/* PACKAGE REQUEST HISTORY TABLE                                    */}
          {/* ================================================================ */}
          <section className="data-panel">
            <div className="data-panel-top">
              <div>
                <h2>Package Request History</h2>
                <p>
                  {requestsList.length} {requestsList.length === 1 ? 'request' : 'requests'} submitted
                </p>
              </div>
            </div>

            <div className="desktop-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Requested Package</th>
                    <th>Status</th>
                    <th>Your Note</th>
                    <th>Admin Note</th>
                    <th>Requested At</th>
                    <th>Decided At</th>
                    <th className="text-right w-[100px]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requestsLoading ? (
                    <tr>
                      <td colSpan={7} className="p-0">
                        <TableSkeleton rows={4} columns={6} showHeader={false} />
                      </td>
                    </tr>
                  ) : paginatedRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="table-empty-state">
                        No package upgrade requests yet.
                      </td>
                    </tr>
                  ) : (
                    paginatedRequests.map((req) => (
                      <tr key={req.id}>
                        <td>
                          <div>
                            <strong className="block text-[#0f172a] dark:text-[#f8fafc]">
                              {req.package?.name || 'Package'}{' '}
                              <small className="text-[#64748b] dark:text-[#94a3b8] font-medium">
                                ({formatPrice(req.package?.price || 0)})
                              </small>
                            </strong>
                            <small className="text-[#64748b] dark:text-[#94a3b8] text-[12px]">
                              {req.package?.domain_limit} domains ·{' '}
                              {req.package?.monthly_emails?.toLocaleString()} emails/mo
                            </small>
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="text-[#334155] dark:text-[#cbd5e1] text-[13px]">
                          {req.note || <span className="text-[#94a3b8]">—</span>}
                        </td>
                        <td className="text-[#334155] dark:text-[#cbd5e1] text-[13px]">
                          {req.admin_note || <span className="text-[#94a3b8]">—</span>}
                        </td>
                        <td className="text-[#64748b] dark:text-[#94a3b8] text-[12.5px]">
                          {formatDateTime(req.created_at)}
                        </td>
                        <td className="text-[#64748b] dark:text-[#94a3b8] text-[12.5px]">
                          {formatDateTime(req.decided_at)}
                        </td>
                        <td className="text-right">
                          {req.status === 'pending' ? (
                            <button
                              type="button"
                              className="button button-secondary button-sm text-[#dc2626] border-[#fecaca] dark:border-[rgba(239,68,68,0.35)]"
                              
                              onClick={() => {
                                setCancelError(null)
                                setCancelTarget(req)
                              }}
                            >
                              Cancel
                            </button>
                          ) : (
                            <span className="text-[#94a3b8] text-[12px]">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <TablePagination
              pageIndex={historyPagination.pageIndex}
              pageSize={historyPagination.pageSize}
              totalItems={requestsList.length}
              pageSizeOptions={[5, 10, 20]}
              onPageChange={(pageIndex) => setHistoryPagination((prev) => ({ ...prev, pageIndex }))}
              onPageSizeChange={(pageSize) => setHistoryPagination({ pageIndex: 0, pageSize })}
            />
          </section>
        </>
      )}

      {/* ================================================================ */}
      {/* MODAL 1: REQUEST PACKAGE UPGRADE / SWITCH                        */}
      {/* ================================================================ */}
      {requestTarget && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !requestPackageMutation.isPending) {
              setRequestTarget(null)
            }
          }}
        >
          <section
            className="action-dialog w-[min(480px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-pkg-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={requestPackageMutation.isPending}
              onClick={() => setRequestTarget(null)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <Sparkles size={19} />
            </div>
            <div className="eyebrow">REQUEST PACKAGE</div>
            <h2 id="request-pkg-title">Switch to {requestTarget.name} Plan</h2>
            <p>
              Submit a request to switch your workspace to <b>{requestTarget.name}</b> (
              {formatPrice(requestTarget.price)}
              {requestTarget.price > 0 ? '/mo' : ''} · {requestTarget.domain_limit} domains ·{' '}
              {requestTarget.monthly_emails.toLocaleString()} emails/mo).
            </p>

            {requestFormError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mb-3.5 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{requestFormError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitRequestPackage} className="dialog-form">
              <label>
                Note for admin (optional)
                <textarea
                  rows={3}
                  placeholder="e.g. Adding two client domains"
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  disabled={requestPackageMutation.isPending}
                />
              </label>

              <div className="flex gap-2 mt-2.5">
                <button
                  type="button"
                  className="button button-secondary flex-1"
                  
                  disabled={requestPackageMutation.isPending}
                  onClick={() => setRequestTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button-primary flex-1"
                  
                  disabled={requestPackageMutation.isPending}
                >
                  {requestPackageMutation.isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Sending…</span>
                    </>
                  ) : (
                    <span>Send request</span>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 2: CANCEL PENDING REQUEST CONFIRMATION                     */}
      {/* ================================================================ */}
      {cancelTarget && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !cancelRequestMutation.isPending) {
              setCancelTarget(null)
            }
          }}
        >
          <section
            className="action-dialog action-dialog-sm w-[min(420px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-req-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={cancelRequestMutation.isPending}
              onClick={() => setCancelTarget(null)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon bg-[#fee2e2] dark:bg-[rgba(239,68,68,0.14)] text-[#dc2626]" >
              <XCircle size={19} />
            </div>
            <div className="eyebrow text-[#dc2626]" >
              CANCEL REQUEST
            </div>
            <h2 id="cancel-req-title">Cancel package request</h2>
            <p>
              Are you sure you want to cancel your pending request for the{' '}
              <b>{cancelTarget.package?.name || 'selected'}</b> plan?
            </p>

            {cancelError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mt-3 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{cancelError}</span>
              </div>
            )}

            <div className="flex gap-[9px] mt-[18px]">
              <button
                type="button"
                className="button button-secondary flex-1"
                
                disabled={cancelRequestMutation.isPending}
                onClick={() => setCancelTarget(null)}
              >
                Keep request
              </button>
              <button
                type="button"
                className="button button-primary flex-1 bg-[#dc2626] border-[#dc2626] text-[#fff]"
                
                disabled={cancelRequestMutation.isPending}
                onClick={handleConfirmCancelRequest}
              >
                {cancelRequestMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Cancelling…</span>
                  </>
                ) : (
                  <span>Yes, cancel request</span>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
