'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Copy,
  Eye,
  Loader2,
  Mail,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldBan,
  Trash2,
  UserX,
  X,
} from '@/components/solar-icons'
import { DataExportMenu } from '@/components/data-export-menu'
import {
  FloatingRowActionMenu,
  RowActionDivider,
  RowActionMenuItem,
} from '@/components/floating-row-action-menu'
import { StatusBadge } from '@/components/status-badge'
import { TableSkeleton } from '@/components/skeleton-loader'
import { TablePagination } from '@/components/table-pagination'
import { formatApiErrorMessage } from '@/lib/api-client'
import type { SuppressionItem } from '@/lib/api/suppressions'
import {
  useAddSuppressionMutation,
  useDeleteSuppressionMutation,
  useSuppressionsQuery,
} from '@/lib/hooks/use-suppressions-query'
import { authToken } from '@/lib/auth-token'
import { useWorkspacesQuery } from '@/lib/hooks/use-workspaces-query'

type Props = {
  route?: string
  onAction: (message: string) => void
}

function getReasonFromRoute(route?: string): string {
  if (!route) return 'all'
  const lower = route.toLowerCase()
  if (lower.includes('bounce')) return 'bounce'
  if (lower.includes('unsubscribe')) return 'unsubscribe'
  if (lower.includes('complaint')) return 'complaint'
  if (lower.includes('manual') || lower.includes('blocklist')) return 'manual'
  return 'all'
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

function getReasonBadgeStyle(reason: string): { bg: string; color: string; border: string; label: string } {
  const lower = (reason || 'manual').toLowerCase()
  if (lower === 'bounce') {
    return { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', label: 'Bounce' }
  }
  if (lower === 'complaint') {
    return { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa', label: 'Complaint' }
  }
  if (lower === 'unsubscribe') {
    return { bg: '#fefce8', color: '#a16207', border: '#fef08a', label: 'Unsubscribe' }
  }
  return { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', label: 'Manual' }
}

export function SuppressionsPage({ route = 'suppressions', onAction }: Props) {
  const { data: workspacesRes } = useWorkspacesQuery()
  const isReadOnly = useMemo(() => {
    const list = workspacesRes?.data?.workspaces ?? []
    const storedId = typeof window !== 'undefined' ? authToken.getWorkspaceId() : null
    const active = list.find((w) => w.id === storedId) ?? list[0]
    return active?.access === 'read'
  }, [workspacesRes])

  // Server-side filter & pagination state
  const [reasonFilter, setReasonFilter] = useState<string>(() => getReasonFromRoute(route))
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [newNote, setNewNote] = useState('')
  const [addError, setAddError] = useState<string | null>(null)

  const [viewTarget, setViewTarget] = useState<SuppressionItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SuppressionItem | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Floating 3-dots menu
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [menuAnchorRect, setMenuAnchorRect] = useState<DOMRect | null>(null)

  // Sync route changes
  useEffect(() => {
    setReasonFilter(getReasonFromRoute(route))
    setPage(1)
  }, [route])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [searchInput])

  // Close floating menu on outside click / Escape
  useEffect(() => {
    if (!expandedId) return
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      if (target.closest('.row-action-menu') || target.closest('.row-action-trigger')) return
      setExpandedId(null)
      setMenuAnchorRect(null)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedId(null)
        setMenuAnchorRect(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [expandedId])

  // Queries & Mutations
  const {
    data: suppressionsRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSuppressionsQuery({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    reason: reasonFilter !== 'all' ? reasonFilter : undefined,
  })

  const addMutation = useAddSuppressionMutation()
  const deleteMutation = useDeleteSuppressionMutation()

  const paginatedData = suppressionsRes?.data
  const items: SuppressionItem[] = useMemo(() => {
    if (Array.isArray(paginatedData?.items)) return paginatedData.items
    return []
  }, [paginatedData])

  const totalItems = typeof paginatedData?.total === 'number' ? paginatedData.total : items.length
  const totalPages = typeof paginatedData?.total_pages === 'number' ? paginatedData.total_pages : 1

  // Summary counts for current view
  const summaryCounts = useMemo(() => {
    let bounce = 0
    let unsubscribe = 0
    let complaint = 0
    let manual = 0
    items.forEach((item) => {
      const r = (item.reason || '').toLowerCase()
      if (r === 'bounce') bounce++
      else if (r === 'unsubscribe') unsubscribe++
      else if (r === 'complaint') complaint++
      else manual++
    })
    return { bounce, unsubscribe, complaint, manual }
  }, [items])

  // Export rows
  const exportRows = useMemo(() => {
    return items.map((item) => ({
      Email: item.email,
      Reason: item.reason,
      Note: item.note || '',
      'Created At': item.created_at,
    }))
  }, [items])

  const handleOpenAddModal = () => {
    setNewEmail('')
    setNewNote('')
    setAddError(null)
    setAddModalOpen(true)
  }

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newEmail.trim()) {
      setAddError('Email address is required.')
      return
    }

    setAddError(null)
    try {
      const res = await addMutation.mutateAsync({
        email: newEmail.trim(),
        note: newNote.trim() || undefined,
      })
      setAddModalOpen(false)
      onAction(res?.message || 'Address suppressed.')
    } catch (err: any) {
      setAddError(formatApiErrorMessage(err, 'Failed to suppress email address.'))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleteError(null)

    try {
      const res = await deleteMutation.mutateAsync(deleteTarget.id)
      const removedEmail = deleteTarget.email
      setDeleteTarget(null)
      onAction(res?.message || `“${removedEmail}” removed from the suppression list.`)
    } catch (err: any) {
      setDeleteError(formatApiErrorMessage(err, 'Failed to remove address from suppression list.'))
    }
  }

  const reasonTabs: Array<{ id: string; label: string }> = [
    { id: 'all', label: 'All Suppressions' },
    { id: 'bounce', label: 'Bounces' },
    { id: 'unsubscribe', label: 'Unsubscribes' },
    { id: 'complaint', label: 'Complaints' },
    { id: 'manual', label: 'Manual' },
  ]

  return (
    <>
      {/* Page Heading */}
      <div className="page-heading-row">
        <div className="min-w-0 flex-1">
          <div className="page-eyebrow">
            DELIVERABILITY <span>/</span> SUPPRESSION LIST
          </div>
          <h1>Suppression List</h1>
          <p>
            Protect sender reputation by automatically blocking hard bounces, spam complaints,
            opt-outs, and manually suppressed addresses.
          </p>
        </div>

        <div
          className="page-heading-actions shrink-0 flex-nowrap whitespace-nowrap items-center"
          
        >
          <button
            type="button"
            className="button button-secondary whitespace-nowrap"
            
            onClick={() => {
              refetch()
              onAction('Suppression list refreshed.')
            }}
            disabled={isFetching}
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            <span>{isFetching ? 'Refreshing…' : 'Refresh'}</span>
          </button>

          <DataExportMenu rows={exportRows} fileName="nanomailer-suppressions" onAction={onAction} />

          {!isReadOnly && (
            <button
              type="button"
              className="button button-primary whitespace-nowrap"
              onClick={handleOpenAddModal}
            >
              <Plus size={15} />
              <span>Suppress address</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Strip */}
      <section className="transactional-metrics mb-[18px]" >
        <article>
          <small>Total suppressed</small>
          <b>{totalItems.toLocaleString()}</b>
          <span>
            <ShieldBan size={13} /> Protected addresses
          </span>
        </article>
        <article>
          <small>Hard bounces</small>
          <b className="text-[#dc2626]">{summaryCounts.bounce.toLocaleString()}</b>
          <span className="text-[#dc2626]">
            <AlertTriangle size={13} /> Current page
          </span>
        </article>
        <article>
          <small>Opt-outs &amp; complaints</small>
          <b className="text-[#d97706]">
            {(summaryCounts.unsubscribe + summaryCounts.complaint).toLocaleString()}
          </b>
          <span className="text-[#d97706]">
            <AlertOctagon size={13} /> Unsubscribes &amp; FBL
          </span>
        </article>
        <article>
          <small>Manual blocks</small>
          <b className="text-[#334155] dark:text-[#cbd5e1]">{summaryCounts.manual.toLocaleString()}</b>
          <span className="text-[#64748b] dark:text-[#94a3b8]">
            <UserX size={13} /> Added by team
          </span>
        </article>
      </section>

      {/* Reason Tabs */}
      <div className="section-tabs mb-5" >
        {reasonTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={reasonFilter === tab.id ? 'active' : ''}
            onClick={() => {
              setReasonFilter(tab.id)
              setPage(1)
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error Alert */}
      {isError && (
        <div className="transactional-error-banner mb-4"  role="alert">
          <AlertCircle size={18} />
          <div className="error-body">
            <strong>Failed to load suppression list:</strong>
            <p>{formatApiErrorMessage(error, 'Could not fetch suppressions from server.')}</p>
          </div>
          <button
            type="button"
            className="button button-secondary button-sm"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Data Panel */}
      <section className="data-panel">
        <div className="data-panel-top">
          <div>
            <h2>Suppressed Email Addresses</h2>
            <p>
              {totalItems.toLocaleString()} {totalItems === 1 ? 'address' : 'addresses'} · Page{' '}
              {page} of {Math.max(1, totalPages)}
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="table-filter-bar">
          <label className="table-search-control">
            <Search size={15} aria-hidden="true" />
            <input
              aria-label="Search suppressed addresses"
              placeholder="Search by email or note…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput('')}
              >
                ×
              </button>
            )}
          </label>

          <div className="table-filter-controls">
            <label className="table-filter-control">
              {/* <span>Reason</span> */}
              <select
                aria-label="Filter by reason"
                value={reasonFilter}
                onChange={(e) => {
                  setReasonFilter(e.target.value)
                  setPage(1)
                }}
              >
                <option value="all">All reasons</option>
                <option value="bounce">Bounce</option>
                <option value="unsubscribe">Unsubscribe</option>
                <option value="complaint">Complaint</option>
                <option value="manual">Manual</option>
              </select>
            </label>

            <button
              type="button"
              className="table-reset-button"
              disabled={!searchInput && reasonFilter === 'all'}
              onClick={() => {
                setSearchInput('')
                setDebouncedSearch('')
                setReasonFilter('all')
                setPage(1)
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="desktop-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Suppressed Address</th>
                <th>Reason</th>
                <th>Note / Diagnostic</th>
                <th>Suppressed At</th>
                <th className="text-right w-[60px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-0">
                    <TableSkeleton rows={6} columns={5} showHeader={false} />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty-state">
                    {debouncedSearch || reasonFilter !== 'all'
                      ? 'No suppressed addresses match your search or filter.'
                      : 'Your suppression list is empty. Click "+ Suppress address" to block an address.'}
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => {
                  const badge = getReasonBadgeStyle(item.reason)
                  const isExpanded = expandedId === item.id
                  const initial = (item.email?.[0] || 'S').toUpperCase()

                  return (
                    <tr
                      key={item.id || idx}
                      className={`${`${isExpanded ? 'row-action-active' : ''} cursor-pointer relative`} ${(isExpanded) ? "z-[100]" : "z-[1]"}`}
                      style={{ backgroundColor: isExpanded ? '#f8fafc' : undefined }}
                      onClick={() => setViewTarget(item)}
                    >
                      <td>
                        <div className="table-name-cell">
                          <span
                            className="table-row-avatar"
                            style={{ backgroundColor: badge.bg, color: badge.color }}
                          >
                            {initial}
                          </span>
                          <span>
                            <b>{item.email}</b>
                            <small>Excluded from future sends</small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className="inline-flex items-center py-[3px] px-[9px] rounded-full text-[12px] font-[650]" style={{ backgroundColor: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="max-w-[340px] text-[#475569] dark:text-[#cbd5e1] text-[13px]">
                        <span
                          className="block overflow-hidden text-ellipsis whitespace-nowrap"
                          title={item.note || ''}
                        >
                          {item.note || <span className="text-[#94a3b8]">No note provided</span>}
                        </span>
                      </td>
                      <td className="text-[#64748b] dark:text-[#94a3b8] text-[13px]">
                        {formatDateTime(item.created_at)}
                      </td>
                      <td
                        className="row-action-cell text-right relative"
                        
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className={`row-action-trigger ${isExpanded ? 'active' : ''}`}
                          aria-label={`Open actions for ${item.email}`}
                          aria-expanded={isExpanded}
                          onClick={(e) => {
                            e.stopPropagation()
                            const rect = e.currentTarget.getBoundingClientRect()
                            if (isExpanded) {
                              setExpandedId(null)
                              setMenuAnchorRect(null)
                            } else {
                              setExpandedId(item.id)
                              setMenuAnchorRect(rect)
                            }
                          }}
                        >
                          <MoreHorizontal size={16} />
                        </button>

                        <FloatingRowActionMenu
                          isOpen={isExpanded}
                          anchorRect={menuAnchorRect}
                          onClose={() => {
                            setExpandedId(null)
                            setMenuAnchorRect(null)
                          }}
                        >
                          <RowActionMenuItem
                            icon={Eye}
                            label="View details"
                            onClick={() => {
                              setViewTarget(item)
                              setExpandedId(null)
                              setMenuAnchorRect(null)
                            }}
                          />
                          <RowActionMenuItem
                            icon={Copy}
                            label="Copy email address"
                            onClick={() => {
                              navigator.clipboard.writeText(item.email)
                              onAction(`Copied ${item.email} to clipboard.`)
                              setExpandedId(null)
                              setMenuAnchorRect(null)
                            }}
                          />
                          {!isReadOnly && (
                            <>
                              <RowActionDivider />
                              <RowActionMenuItem
                                icon={Trash2}
                                label="Remove suppression"
                                isDanger
                                onClick={() => {
                                  setDeleteError(null)
                                  setDeleteTarget(item)
                                  setExpandedId(null)
                                  setMenuAnchorRect(null)
                                }}
                              />
                            </>
                          )}
                        </FloatingRowActionMenu>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Server-side Pagination */}
        <TablePagination
          pageIndex={page - 1}
          pageSize={pageSize}
          totalItems={totalItems}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={(nextIndex) => setPage(nextIndex + 1)}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize)
            setPage(1)
          }}
        />
      </section>

      {/* ================================================================ */}
      {/* MODAL 1: ADD SUPPRESSION (POST /api/suppressions/add-suppression)*/}
      {/* ================================================================ */}
      {addModalOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !addMutation.isPending) {
              setAddModalOpen(false)
            }
          }}
        >
          <section
            className="action-dialog w-[min(480px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-suppression-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={addMutation.isPending}
              onClick={() => setAddModalOpen(false)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <ShieldBan size={19} />
            </div>
            <div className="eyebrow">SUPPRESSION LIST</div>
            <h2 id="add-suppression-title">Suppress an email address</h2>
            <p>
              Manually add an address to prevent all future transactional and campaign deliveries to
              it.
            </p>

            {addError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mb-3.5 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitAdd} className="dialog-form">
              <label>
                <span>
                  Email address <strong className="text-[#ef4444]">*</strong>
                </span>
                <input
                  type="email"
                  placeholder="stop@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  disabled={addMutation.isPending}
                  autoFocus
                  required
                />
              </label>

              <label>
                Reason note (optional)
                <textarea
                  rows={3}
                  placeholder="e.g. Asked to stop by phone"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  disabled={addMutation.isPending}
                />
              </label>

              <div className="flex gap-2 mt-2.5">
                <button
                  type="button"
                  className="button button-secondary flex-1"
                  
                  disabled={addMutation.isPending}
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button-primary flex-1"
                  
                  disabled={addMutation.isPending}
                >
                  {addMutation.isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Suppressing…</span>
                    </>
                  ) : (
                    <span>Suppress address</span>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 2: SUPPRESSION DETAILS                                     */}
      {/* ================================================================ */}
      {viewTarget && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewTarget(null)
          }}
        >
          <section
            className="action-dialog action-dialog-lg w-[min(500px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="suppression-details-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              onClick={() => setViewTarget(null)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <Mail size={19} />
            </div>
            <div className="eyebrow">SUPPRESSION DETAILS</div>
            <h2 id="suppression-details-title">{viewTarget.email}</h2>
            <p>Address is currently blocked from receiving workspace emails.</p>

            <div className="modal-details-body">
              <div
                className="flex justify-between py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Suppression ID</span>
                <code className="text-[12px] text-[#0f172a] dark:text-[#f8fafc] break-all">
                  {viewTarget.id}
                </code>
              </div>

              <div
                className="flex justify-between items-center py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Reason</span>
                <StatusBadge status={viewTarget.reason || 'manual'} />
              </div>

              <div
                className="flex flex-col gap-1 py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Note / Diagnostic</span>
                <span className="text-[13.5px] text-[#0f172a] dark:text-[#f8fafc] leading-[1.5]">
                  {viewTarget.note || 'No note provided'}
                </span>
              </div>

              <div
                className="flex justify-between py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Suppressed At</span>
                <span>{formatDateTime(viewTarget.created_at)}</span>
              </div>
            </div>

            <div className="flex gap-[9px] mt-[18px]">
              <button
                type="button"
                className="button button-secondary flex-1"
                
                onClick={() => setViewTarget(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="button button-primary flex-1 bg-[#dc2626] border-[#dc2626] text-[#fff]"
                
                onClick={() => {
                  const target = viewTarget
                  setViewTarget(null)
                  setDeleteError(null)
                  setDeleteTarget(target)
                }}
              >
                <Trash2 size={14} />
                <span>Remove suppression</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 3: REMOVE SUPPRESSION CONFIRMATION                         */}
      {/* ================================================================ */}
      {deleteTarget && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteMutation.isPending) {
              setDeleteTarget(null)
            }
          }}
        >
          <section
            className="action-dialog action-dialog-sm w-[min(420px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-suppression-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={deleteMutation.isPending}
              onClick={() => setDeleteTarget(null)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon bg-[#fee2e2] dark:bg-[rgba(239,68,68,0.14)] text-[#dc2626]" >
              <Trash2 size={19} />
            </div>
            <div className="eyebrow text-[#dc2626]" >
              REMOVE SUPPRESSION
            </div>
            <h2 id="delete-suppression-title">Remove from suppression list</h2>
            <p>
              Are you sure you want to remove <b>{deleteTarget.email}</b> from the suppression list?
              Future emails will be allowed to send to this address again.
            </p>

            {deleteError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mt-3 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex gap-[9px] mt-[18px]">
              <button
                type="button"
                className="button button-secondary flex-1"
                
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-primary flex-1 bg-[#dc2626] border-[#dc2626] text-[#fff]"
                
                disabled={deleteMutation.isPending}
                onClick={handleConfirmDelete}
              >
                {deleteMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Removing…</span>
                  </>
                ) : (
                  <span>Remove address</span>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
