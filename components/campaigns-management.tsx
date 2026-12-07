'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Globe2,
  Inbox,
  LayoutTemplate,
  Loader2,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Send,
  Sparkles,
  Tag,
  Trash2,
  Users,
  Workflow,
  X,
} from '@/components/solar-icons'
import { CardsGridSkeleton, DetailPageSkeleton, TableSkeleton } from '@/components/skeleton-loader'
import {
  useCampaignsQuery,
  useCampaignByIdQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  useDeleteCampaignMutation,
  useSendCampaignMutation,
  useReRunCampaignMutation,
} from '@/lib/hooks/use-campaigns-query'
import { useDomainsQuery } from '@/lib/hooks/use-domains-query'
import { useTemplatesQuery } from '@/lib/hooks/use-templates-query'
import { contactsApi } from '@/lib/api/contacts'
import type { CampaignItem, CampaignRequestPayload, CampaignStats } from '@/lib/api/campaigns'
import type { TemplateItem } from '@/lib/api/templates'
import { TablePagination } from '@/components/table-pagination'
import { StatusBadge } from '@/components/status-badge'
import { ActivityProgressBarList, type ActivityProgressItem } from '@/components/ui/activity-progress'
import {
  StepwiseActivityProgress,
  formatDurationBetween,
  type ActivityStepItem,
} from '@/components/ui/stepwise-activity-progress'
import {
  FloatingRowActionMenu,
  RowActionMenuItem,
  RowActionDivider,
} from '@/components/floating-row-action-menu'
import { EmailEditor } from '@/components/email-editor'
import {
  VisualEmailBuilder,
  compileBlocksToHtml,
  convertHtmlToEmailBlocks,
  getBlocksForPreset,
  type EmailBlock,
} from '@/components/visual-email-builder'
import { EMAIL_TEMPLATES } from '@/lib/email-templates'

import { safeText } from '@/components/campaigns/campaigns-helpers'

// Format date nicely
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleString([], {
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

// Extract campaigns from various response structures
export function extractCampaigns(res: any): CampaignItem[] {
  if (!res) return []
  if (Array.isArray(res)) return res
  if (Array.isArray(res.data)) return res.data
  if (res.data && Array.isArray(res.data.items)) return res.data.items
  if (Array.isArray(res.items)) return res.items
  return []
}

interface CampaignsManagementProps {
  route: string
  onAction?: (msg: string) => void
}

export function CampaignsManagement({ route, onAction = () => { } }: CampaignsManagementProps) {
  // Check if we are on edit-draft view (/app/campaigns/{id}/edit) — reuses Create Campaign wizard
  if (route.startsWith('campaigns/') && route.endsWith('/edit')) {
    const campaignId = route.replace(/^campaigns\//, '').replace(/\/edit$/, '')
    return <CampaignBuilderView initialCampaignId={campaignId} mode="edit-draft" onAction={onAction} />
  }

  // Check if we are on re-run view (/app/campaigns/{id}/re-run) — reuses Create Campaign wizard
  if (route.startsWith('campaigns/') && route.endsWith('/re-run')) {
    const campaignId = route.replace(/^campaigns\//, '').replace(/\/re-run$/, '')
    return <CampaignBuilderView initialCampaignId={campaignId} mode="re-run" onAction={onAction} />
  }

  // Check if we are on report view (/app/campaigns/{id}/report)
  if (route.startsWith('campaigns/') && route.endsWith('/report')) {
    const campaignId = route.replace(/^campaigns\//, '').replace(/\/report$/, '')
    return <CampaignReportView campaignId={campaignId} onAction={onAction} />
  }

  // Check if we are on create campaign wizard (/app/campaigns/create)
  if (route === 'campaigns/create') {
    return <CampaignBuilderView onAction={onAction} />
  }

  return <CampaignsListView route={route} onAction={onAction} />
}

/* =========================================================================
   CAMPAIGNS LIST VIEW
   ========================================================================= */
function CampaignsListView({ route, onAction }: { route: string; onAction: (msg: string) => void }) {
  const router = useRouter()
  // Determine initial status filter from URL subroute
  const initialStatus = route === 'campaigns/drafts'
    ? 'draft'
    : route === 'campaigns/sending'
      ? 'sending'
      : route === 'campaigns/sent'
        ? 'sent'
        : 'all'

  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Floating Action Menu state
  const [activeMenuCampaignId, setActiveMenuCampaignId] = useState<string | null>(null)
  const [menuAnchorRect, setMenuAnchorRect] = useState<DOMRect | null>(null)

  // Modal states
  const [sendModalCampaign, setSendModalCampaign] = useState<CampaignItem | null>(null)
  const [deleteModalCampaign, setDeleteModalCampaign] = useState<CampaignItem | null>(null)
  const [editModalCampaign, setEditModalCampaign] = useState<CampaignItem | null>(null)

  // Query
  const {
    data: campaignsRes,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useCampaignsQuery({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
    status: selectedStatus !== 'all' ? selectedStatus : undefined,
  })

  // Mutations
  const sendCampaignMutation = useSendCampaignMutation()
  const deleteCampaignMutation = useDeleteCampaignMutation()
  const updateCampaignMutation = useUpdateCampaignMutation()

  const campaigns = useMemo(() => extractCampaigns(campaignsRes), [campaignsRes])
  const totalItems = useMemo(() => {
    if (campaignsRes?.data && 'total' in (campaignsRes.data as any)) {
      return (campaignsRes.data as any).total ?? campaigns.length
    }
    return campaigns.length
  }, [campaignsRes, campaigns.length])

  // Summary counts
  const draftCount = campaigns.filter((c) => c.status?.toLowerCase() === 'draft').length
  const sentCount = campaigns.filter((c) => c.status?.toLowerCase() === 'sent').length
  const sendingCount = campaigns.filter((c) => c.status?.toLowerCase() === 'sending').length

  const handleOpenSend = (campaign: CampaignItem) => {
    setActiveMenuCampaignId(null)
    setMenuAnchorRect(null)
    setSendModalCampaign(campaign)
  }

  const handleOpenReRun = (campaign: CampaignItem) => {
    setActiveMenuCampaignId(null)
    setMenuAnchorRect(null)
    router.push(`/app/campaigns/${campaign.id}/re-run`)
  }

  const handleOpenDelete = (campaign: CampaignItem) => {
    setActiveMenuCampaignId(null)
    setMenuAnchorRect(null)
    setDeleteModalCampaign(campaign)
  }

  const handleOpenEdit = (campaign: CampaignItem) => {
    setActiveMenuCampaignId(null)
    setMenuAnchorRect(null)
    setEditModalCampaign(campaign)
  }

  const confirmSend = async () => {
    if (!sendModalCampaign) return
    try {
      await sendCampaignMutation.mutateAsync(sendModalCampaign.id)
      onAction(`“${sendModalCampaign.name}” has been queued and sent.`)
      setSendModalCampaign(null)
      refetch()
    } catch (err: any) {
      onAction(`Failed to send campaign: ${err?.message || 'Unknown error'}`)
    }
  }

  const confirmDelete = async () => {
    if (!deleteModalCampaign) return
    try {
      await deleteCampaignMutation.mutateAsync(deleteModalCampaign.id)
      onAction(`“${deleteModalCampaign.name}” has been deleted.`)
      setDeleteModalCampaign(null)
      refetch()
    } catch (err: any) {
      onAction(`Failed to delete campaign: ${err?.message || 'Unknown error'}`)
    }
  }

  const activeMenuCampaign = campaigns.find((c) => c.id === activeMenuCampaignId)

  return (
    <>
      {/* Page Heading */}
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            NANOMAILER WORKSPACE <span>/</span> CAMPAIGNS
          </div>
          <h1>Email Campaigns</h1>
          <p>Create, broadcast, and analyze email campaigns to your audience.</p>
        </div>
        <div className="page-heading-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh campaigns"
          >
            <RotateCw size={14} className={isFetching ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <Link href="/app/campaigns/create" className="button button-primary">
            <Plus size={15} />
            <span>Create campaign</span>
          </Link>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="section-tabs mb-[22px]" >
        <Link className={selectedStatus === 'all' && route === 'campaigns' ? 'active' : ''} href="/app/campaigns" onClick={() => setSelectedStatus('all')}>
          All campaigns
        </Link>
        <Link className={selectedStatus === 'draft' || route === 'campaigns/drafts' ? 'active' : ''} href="/app/campaigns/drafts" onClick={() => setSelectedStatus('draft')}>
          Drafts {draftCount > 0 && <span className="tab-counter-badge">{draftCount}</span>}
        </Link>
        <Link className={selectedStatus === 'sending' || route === 'campaigns/sending' ? 'active' : ''} href="/app/campaigns/sending" onClick={() => setSelectedStatus('sending')}>
          Sending {sendingCount > 0 && <span className="tab-counter-badge tab-counter-blue">{sendingCount}</span>}
        </Link>
        <Link className={selectedStatus === 'sent' || route === 'campaigns/sent' ? 'active' : ''} href="/app/campaigns/sent" onClick={() => setSelectedStatus('sent')}>
          Sent {sentCount > 0 && <span className="tab-counter-badge tab-counter-green">{sentCount}</span>}
        </Link>
        <Link className={route === 'campaigns/templates' ? 'active' : ''} href="/app/campaigns/templates">
          Templates
        </Link>
      </div>

      {/* Main Data Panel */}
      <section className="data-panel">
        <div className="data-panel-top">
          <div>
            <h2>
              {selectedStatus === 'draft'
                ? 'Draft campaigns'
                : selectedStatus === 'sending'
                  ? 'Sending in progress'
                  : selectedStatus === 'sent'
                    ? 'Sent campaigns'
                    : 'Recent campaigns'}
            </h2>
            <p>
              {totalItems.toLocaleString()} {totalItems === 1 ? 'campaign' : 'campaigns'} in this view
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="table-filter-bar">
          <label className="table-search-control">
            <Search size={15} aria-hidden="true" />
            <input
              aria-label="Search campaigns"
              placeholder="Search campaigns by name, subject, or tag…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => setSearch('')}>
                ×
              </button>
            )}
          </label>
          <div className="table-filter-controls">
            <label className="table-filter-control">
              {/* <span>Status</span> */}
              <select
                aria-label="Filter by status"
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value)
                  setPage(1)
                }}
              >
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="sending">Sending</option>
                <option value="sent">Sent</option>
              </select>
            </label>
            <button
              className="table-reset-button"
              type="button"
              disabled={!search && selectedStatus === 'all'}
              onClick={() => {
                setSearch('')
                setSelectedStatus('all')
                setPage(1)
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div
            className="p-4 m-4 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fee2e2] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] flex items-center gap-2.5"
          >
            <AlertCircle size={18} />
            <div className="flex-1">
              <b>Failed to load campaigns:</b> {error.message || 'Please check your connection.'}
            </div>
            <button
              type="button"
              className="button button-secondary min-h-[30px] py-0 px-2.5 text-[13px]"
              onClick={() => refetch()}

            >
              Retry
            </button>
          </div>
        )}

        {/* Desktop Table View */}
        <div className="desktop-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Status</th>
                <th>Audience / Tags</th>
                <th>Performance</th>
                <th>Date</th>
                <th className="text-right w-[50px]">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-0">
                    <TableSkeleton rows={6} columns={5} showHeader={false} />
                  </td>
                </tr>
              ) : campaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty-state py-[50px] px-5 text-center" >
                    <div
                      className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#2563eb] mb-3"
                    >
                      <Send size={22} />
                    </div>
                    <h3 className="mt-0 mx-0 mb-1.5 text-[15px] text-[#0f172a] dark:text-[#f8fafc]">
                      No campaigns found
                    </h3>
                    <p className="mt-0 mx-0 mb-4 text-[#64748b] dark:text-[#94a3b8] text-[13.5px]">
                      {search || selectedStatus !== 'all'
                        ? 'No campaigns match your current filters. Try resetting the search or status.'
                        : 'Create your first email campaign to broadcast product updates or announcements.'}
                    </p>
                    <Link href="/app/campaigns/create" className="button button-primary">
                      <Plus size={14} /> Create campaign
                    </Link>
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => {
                  const isExpanded = activeMenuCampaignId === c.id
                  const statusNormalized = (c.status || 'draft').toLowerCase()
                  const isDraft = statusNormalized === 'draft'
                  const isSending = statusNormalized === 'sending'
                  const isSent = statusNormalized === 'sent'

                  return (
                    <tr
                      key={c.id}
                      className={`${isExpanded ? 'row-action-active' : ''} cursor-pointer`}

                      onClick={(e) => {
                        const target = e.target as HTMLElement
                        if (target.closest('button') || target.closest('a') || target.closest('.row-action-cell')) return
                        router.push(isDraft ? `/app/campaigns/${c.id}/edit` : `/app/campaigns/${c.id}/report`)
                      }}
                    >
                      {/* Name & Subject */}
                      <td>
                        <div className="table-name-cell">
                          <span className={`table-row-avatar avatar-campaign`}>
                            <Send size={14} />
                          </span>
                          <span>
                            <b>{c.name}</b>
                            <small>{c.subject || 'No subject line specified'}</small>
                          </span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td>
                        <StatusBadge status={c.status || 'Draft'} />
                      </td>

                      {/* Audience / Tags */}
                      <td>
                        {Array.isArray(c.tags) && c.tags.length > 0 ? (
                          <div className="flex gap-1 flex-wrap">
                            {c.tags.slice(0, 3).map((tag, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-[3px] text-[11.5px] py-0.5 px-[7px] rounded-[4px] bg-[#f1f5f9] dark:bg-[#0f172a] text-[#334155] dark:text-[#cbd5e1] font-medium"
                              >
                                <Tag size={10} color="#64748b" />
                                {tag}
                              </span>
                            ))}
                            {c.tags.length > 3 && (
                              <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                                +{c.tags.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#94a3b8] text-[13px]">All audience</span>
                        )}
                      </td>

                      {/* Performance */}
                      <td>
                        {isSent && c.stats ? (
                          <div className="flex gap-2 text-[12.5px]">
                            <span title="Delivered emails" className="text-[#059669] font-semibold">
                              {c.stats.delivered ?? c.stats.sent ?? 0} sent
                            </span>
                            {c.stats.opened !== undefined && c.stats.sent && c.stats.sent > 0 && (
                              <span className="text-[#2563eb]">
                                {Math.round(((c.stats.opened ?? 0) / c.stats.sent) * 100)}% open
                              </span>
                            )}
                          </div>
                        ) : isSending ? (
                          <span className="text-[#2563eb] text-[12.5px] font-medium">
                            Broadcasting messages…
                          </span>
                        ) : (
                          <span className="text-[#64748b] dark:text-[#94a3b8] text-[12.5px]">Ready to launch</span>
                        )}
                      </td>

                      {/* Date */}
                      <td>
                        <span className="text-[#64748b] dark:text-[#94a3b8] text-[13px]">
                          {formatDate(c.sent_at || c.created_at)}
                        </span>
                      </td>

                      {/* Actions (Floating Action Menu) */}
                      <td className="row-action-cell" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`row-action-trigger ${isExpanded ? 'active' : ''}`}
                          aria-label={`Open ${c.name} actions`}
                          aria-expanded={isExpanded}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (isExpanded) {
                              setActiveMenuCampaignId(null)
                              setMenuAnchorRect(null)
                            } else {
                              const rect = e.currentTarget.getBoundingClientRect()
                              setMenuAnchorRect(rect)
                              setActiveMenuCampaignId(c.id)
                            }
                          }}
                        >
                          <MoreHorizontal size={17} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="mobile-data-cards">
          {campaigns.map((c) => {
            const isMobileDraft = (c.status || 'draft').toLowerCase() === 'draft'
            return (
            <article
              className="mobile-data-card"
              key={c.id}
              onClick={() => {
                router.push(isMobileDraft ? `/app/campaigns/${c.id}/edit` : `/app/campaigns/${c.id}/report`)
              }}
            >
              <div className="mobile-card-top">
                <div>
                  <b>{c.name}</b>
                  <small>{c.subject || 'No subject'}</small>
                </div>
                <StatusBadge status={c.status || 'Draft'} />
              </div>
              <div className="mobile-card-meta">
                <span>{c.from_email || 'Default sender'}</span>
                <span>{formatDate(c.sent_at || c.created_at)}</span>
              </div>
              <div className="flex gap-2 mt-2.5 items-center">
                <Link
                  href={`/app/campaigns/${c.id}/report`}
                  className="button button-secondary button-sm flex-1 text-center"

                  onClick={(e) => e.stopPropagation()}
                >
                  View report
                </Link>
                {c.status === 'draft' && (
                  <>
                    <button
                      type="button"
                      className="button button-secondary button-sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleOpenEdit(c)
                      }}
                      title="Edit campaign"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="button button-primary button-sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleOpenSend(c)
                      }}
                    >
                      Send
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="button button-secondary button-sm text-[#dc2626]"

                  onClick={(e) => {
                    e.stopPropagation()
                    handleOpenDelete(c)
                  }}
                  title="Delete campaign"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </article>
            )
          })}
        </div>

        {/* Pagination */}
        <TablePagination
          pageIndex={page - 1}
          pageSize={pageSize}
          totalItems={totalItems}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={(newIdx) => setPage(newIdx + 1)}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize)
            setPage(1)
          }}
        />
      </section>

      {/* Floating Action Portal Menu */}
      {activeMenuCampaignId && menuAnchorRect && activeMenuCampaign && (
        <FloatingRowActionMenu
          isOpen={Boolean(activeMenuCampaignId)}
          anchorRect={menuAnchorRect}
          onClose={() => {
            setActiveMenuCampaignId(null)
            setMenuAnchorRect(null)
          }}
        >
          {activeMenuCampaign.status === 'draft' ? (
            <>
              <RowActionMenuItem
                icon={Send}
                label="Send campaign now"
                onClick={() => handleOpenSend(activeMenuCampaign)}
              />
              <RowActionMenuItem
                icon={Pencil}
                label="Edit campaign"
                onClick={() => handleOpenEdit(activeMenuCampaign)}
              />
              <RowActionMenuItem
                icon={Eye}
                label="View details & report"
                onClick={() => {
                  router.push(`/app/campaigns/${activeMenuCampaign.id}/report`)
                }}
              />
              <RowActionDivider />
              <RowActionMenuItem
                icon={Trash2}
                label="Delete campaign"
                isDanger
                onClick={() => handleOpenDelete(activeMenuCampaign)}
              />
            </>
          ) : activeMenuCampaign.status === 'sent' ? (
            <>
              <RowActionMenuItem
                icon={BarChart3}
                label="View report & analytics"
                onClick={() => {
                  router.push(`/app/campaigns/${activeMenuCampaign.id}/report`)
                }}
              />
              <RowActionMenuItem
                icon={RotateCw}
                label="Re-run campaign"
                onClick={() => handleOpenReRun(activeMenuCampaign)}
              />
              <RowActionMenuItem
                icon={Copy}
                label="Copy campaign name"
                onClick={() => {
                  navigator.clipboard.writeText(activeMenuCampaign.name)
                  onAction(`“${activeMenuCampaign.name}” copied to clipboard.`)
                  setActiveMenuCampaignId(null)
                }}
              />
              <RowActionDivider />
              <RowActionMenuItem
                icon={Trash2}
                label="Delete campaign"
                isDanger
                onClick={() => handleOpenDelete(activeMenuCampaign)}
              />
            </>
          ) : (
            <>
              <RowActionMenuItem
                icon={Eye}
                label="View sending progress"
                onClick={() => {
                  router.push(`/app/campaigns/${activeMenuCampaign.id}/report`)
                }}
              />
              <RowActionMenuItem
                icon={RotateCw}
                label="Refresh status"
                onClick={() => {
                  refetch()
                  setActiveMenuCampaignId(null)
                }}
              />
            </>
          )}
        </FloatingRowActionMenu>
      )}

      {/* Send Confirmation Modal */}
      {sendModalCampaign && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !sendCampaignMutation.isPending) {
              setSendModalCampaign(null)
            }
          }}
        >
          <div
            className="action-dialog action-dialog-sm max-w-[480px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="send-campaign-modal-title"
            onClick={(e) => e.stopPropagation()}

          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              disabled={sendCampaignMutation.isPending}
              onClick={() => setSendModalCampaign(null)}
            >
              <X size={18} />
            </button>
            <div
              className="dialog-icon text-[#2563eb] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] border border-solid border-[#dbeafe] dark:border-[rgba(59,130,246,0.35)]"

            >
              <Send size={20} />
            </div>
            <div className="eyebrow text-[#2563eb]" >
              BROADCAST CAMPAIGN
            </div>
            <h2 id="send-campaign-modal-title">Send campaign now?</h2>
            <p className="mt-0 mx-0 mb-4 text-[#64748b] dark:text-[#94a3b8] text-[14px] leading-[1.5]">
              You are about to launch <b className="text-[#0f172a] dark:text-[#f8fafc]">“{sendModalCampaign.name}”</b> to your audience. Messages will start delivering immediately through your verified sending MTA nodes.
            </p>
            <div
              className="bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px] p-3.5 mb-5 text-[13px] flex flex-col gap-2"
            >
              <div className="flex justify-between items-center">
                <span className="text-[#64748b] dark:text-[#94a3b8]">Subject</span>
                <b className="text-[#1e293b] dark:text-[#f8fafc] overflow-hidden text-ellipsis whitespace-nowrap max-w-[240px]">
                  {sendModalCampaign.subject || 'No subject'}
                </b>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748b] dark:text-[#94a3b8]">Sender</span>
                <b className="text-[#1e293b] dark:text-[#f8fafc]">{sendModalCampaign.from_email || 'Default sender'}</b>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748b] dark:text-[#94a3b8]">Target audience</span>
                <b className="text-[#1e293b] dark:text-[#f8fafc]">
                  {Array.isArray(sendModalCampaign.tags) && sendModalCampaign.tags.length > 0
                    ? sendModalCampaign.tags.join(', ')
                    : 'All subscribed contacts'}
                </b>
              </div>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                className="button button-secondary"
                disabled={sendCampaignMutation.isPending}
                onClick={() => setSendModalCampaign(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-primary"
                disabled={sendCampaignMutation.isPending}
                onClick={confirmSend}
              >
                {sendCampaignMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="spin" /> Sending…
                  </>
                ) : (
                  <>
                    <Send size={14} /> Send campaign now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalCampaign && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteCampaignMutation.isPending) {
              setDeleteModalCampaign(null)
            }
          }}
        >
          <div
            className="action-dialog action-dialog-sm max-w-[440px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-campaign-modal-title"
            onClick={(e) => e.stopPropagation()}

          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              disabled={deleteCampaignMutation.isPending}
              onClick={() => setDeleteModalCampaign(null)}
            >
              <X size={18} />
            </button>
            <div
              className="dialog-icon text-[#dc2626] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fee2e2] dark:border-[rgba(239,68,68,0.35)]"

            >
              <Trash2 size={20} />
            </div>
            <div className="eyebrow text-[#dc2626]" >
              CONFIRM DELETION
            </div>
            <h2 id="delete-campaign-modal-title">Delete campaign?</h2>
            <p className="mt-0 mx-0 mb-4 text-[#64748b] dark:text-[#94a3b8] text-[14px] leading-[1.5]">
              Are you sure you want to delete <b className="text-[#0f172a] dark:text-[#f8fafc]">“{deleteModalCampaign.name}”</b>?
            </p>

            <div
              className="bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px] py-3 px-3.5 mb-4 text-[13px] flex flex-col gap-2"
            >
              <div className="flex justify-between items-center">
                <span className="text-[#64748b] dark:text-[#94a3b8]">Status</span>
                <StatusBadge status={deleteModalCampaign.status || 'Draft'} />
              </div>
              {deleteModalCampaign.subject && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[#64748b] dark:text-[#94a3b8]">Subject</span>
                  <b className="text-[#334155] dark:text-[#cbd5e1] overflow-hidden text-ellipsis whitespace-nowrap max-w-[240px]">
                    {deleteModalCampaign.subject}
                  </b>
                </div>
              )}
              {deleteModalCampaign.from_email && (
                <div className="flex justify-between items-center">
                  <span className="text-[#64748b] dark:text-[#94a3b8]">Sender</span>
                  <span className="text-[#334155] dark:text-[#cbd5e1] font-medium">{deleteModalCampaign.from_email}</span>
                </div>
              )}
            </div>

            <div
              className="py-3 px-3.5 rounded-[8px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#991b1b] dark:text-[#fca5a5] text-[13px] leading-[1.5] mb-[22px] flex items-start gap-2.5"
            >
              <AlertCircle size={17} className="text-[#dc2626] shrink-0 mt-0.5" />
              <span>
                This action cannot be undone. All campaign data, broadcast statistics, and queued messages will be permanently removed.
              </span>
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                className="button button-secondary min-h-[38px] py-0 px-4 rounded-[8px]"
                disabled={deleteCampaignMutation.isPending}
                onClick={() => setDeleteModalCampaign(null)}

              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger min-h-[38px] py-0 px-[18px] rounded-[8px] bg-[#dc2626] border-[#b91c1c] text-[#ffffff] inline-flex items-center gap-1.5 font-semibold"
                disabled={deleteCampaignMutation.isPending}
                onClick={confirmDelete}

              >
                {deleteCampaignMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="spin" /> Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 size={15} /> Delete campaign
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Edit Modal */}
      {editModalCampaign && (
        <EditCampaignModal
          campaign={editModalCampaign}
          onClose={() => setEditModalCampaign(null)}
          onSuccess={() => {
            setEditModalCampaign(null)
            refetch()
            onAction('Campaign updated successfully.')
          }}
        />
      )}
    </>
  )
}

/* =========================================================================
   EDIT CAMPAIGN MODAL
   ========================================================================= */
function EditCampaignModal({
  campaign,
  onClose,
  onSuccess,
}: {
  campaign: CampaignItem
  onClose: () => void
  onSuccess: () => void
}) {
  const [name, setName] = useState(campaign.name || '')
  const [subject, setSubject] = useState(campaign.subject || '')
  const [fromEmail, setFromEmail] = useState(campaign.from_email || '')
  const [fromName, setFromName] = useState(campaign.from_name || '')
  const [replyTo, setReplyTo] = useState(campaign.reply_to || '')
  const [tagsInput, setTagsInput] = useState((campaign.tags || []).join(', '))
  const [error, setError] = useState<string | null>(null)

  const updateMutation = useUpdateCampaignMutation()

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Campaign name is required.')
      return
    }
    setError(null)

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      await updateMutation.mutateAsync({
        campaignId: campaign.id,
        payload: {
          name: name.trim(),
          subject: subject.trim() || undefined,
          from_email: fromEmail.trim() || undefined,
          from_name: fromName.trim() || undefined,
          reply_to: replyTo.trim() || undefined,
          tags,
        },
      })
      onSuccess()
    } catch (err: any) {
      setError(err?.message || 'Failed to update campaign.')
    }
  }

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !updateMutation.isPending) {
          onClose()
        }
      }}
    >
      <div
        className="action-dialog action-dialog-lg max-w-[520px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-campaign-modal-title"
        onClick={(e) => e.stopPropagation()}

      >
        <button
          type="button"
          className="dialog-close"
          aria-label="Close dialog"
          disabled={updateMutation.isPending}
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <div className="dialog-icon">
          <Pencil size={19} />
        </div>
        <div className="eyebrow">EDIT CAMPAIGN</div>
        <h2 id="edit-campaign-modal-title">Edit Campaign Details</h2>
        <p>Update essential metadata for “{campaign.name}”.</p>

        {error && (
          <div
            className="py-[9px] px-3 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[6px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px] mb-3.5"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="dialog-form">
          <label>
            <span>Campaign name *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Black Friday Special"
            />
          </label>
          <label>
            <span>Subject line</span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Write an engaging subject"
            />
          </label>
          <div className="grid grid-cols-[1fr_1fr] gap-2.5">
            <label>
              <span>From Name</span>
              <input
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="Sender name"
              />
            </label>
            <label>
              <span>From Email</span>
              <input
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                placeholder="sender@domain.com"
              />
            </label>
          </div>
          <label>
            <span>Reply-to email</span>
            <input
              type="email"
              value={replyTo}
              onChange={(e) => setReplyTo(e.target.value)}
              placeholder="replies@domain.com"
            />
          </label>
          <label>
            <span>Target audience tags (comma separated)</span>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="newsletter, customers, leads"
            />
          </label>
          <div className="dialog-actions mt-5 flex justify-end gap-2.5" >
            <button
              type="button"
              className="button button-secondary"
              onClick={onClose}
              disabled={updateMutation.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 size={14} className="spin" /> Saving…
                </>
              ) : (
                'Save changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* =========================================================================
   CAMPAIGN CREATION WIZARD (PRODUCTION CONNECTED TO REAL API)
   ========================================================================= */
function CampaignBuilderView({
  onAction,
  initialCampaignId,
  mode = 'create',
}: {
  onAction: (msg: string) => void
  initialCampaignId?: string
  mode?: 'create' | 're-run' | 'edit-draft'
}) {
  const router = useRouter()
  const isReRunMode = mode === 're-run' && Boolean(initialCampaignId)
  const isEditDraftMode = mode === 'edit-draft' && Boolean(initialCampaignId)
  const hasSourceCampaign = Boolean(initialCampaignId)
  const { data: sourceCampaignRes, isLoading: sourceLoading } = useCampaignByIdQuery(initialCampaignId || '')
  const sourceCampaign = sourceCampaignRes?.data
  const [hydratedFromSource, setHydratedFromSource] = useState(false)
  const updateCampaignMutation = useUpdateCampaignMutation()

  const [step, setStep] = useState(0)
  const labels = ['Campaign details', 'Choose recipients', 'Design email', 'Review & launch']

  // Form states
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('')
  const [fromName, setFromName] = useState('')
  const [fromEmail, setFromEmail] = useState('')
  const [replyTo, setReplyTo] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [htmlContent, setHtmlContent] = useState('')
  const [textContent, setTextContent] = useState('')
  const [designState, setDesignState] = useState<EmailBlock[] | null>(null)
  const [editorType, setEditorType] = useState<'visual_builder' | 'rich_code'>('visual_builder')
  const [templateKey, setTemplateKey] = useState(0)
  const [selectedSavedTemplateId, setSelectedSavedTemplateId] = useState<string | null>(null)
  const [showSavedTemplates, setShowSavedTemplates] = useState(true)
  const [savedTemplateSearch, setSavedTemplateSearch] = useState('')
  const [savedTemplateKindFilter, setSavedTemplateKindFilter] = useState<'all' | 'marketing' | 'transactional'>('all')
  const [validationError, setValidationError] = useState<string | null>(null)

  useEffect(() => {
    setHydratedFromSource(false)
  }, [initialCampaignId])

  useEffect(() => {
    if (!hasSourceCampaign || !sourceCampaign || hydratedFromSource) return
    setName(sourceCampaign.name || '')
    setSubject(sourceCampaign.subject || '')
    setFromName(sourceCampaign.from_name || '')
    setFromEmail(sourceCampaign.from_email || '')
    setReplyTo(sourceCampaign.reply_to || '')
    setSelectedTags(Array.isArray(sourceCampaign.tags) ? sourceCampaign.tags : [])
    setHtmlContent(sourceCampaign.html || '')
    setTextContent(sourceCampaign.text || '')
    if (sourceCampaign.template) {
      setSelectedSavedTemplateId(sourceCampaign.template)
    }

    if (sourceCampaign.html && sourceCampaign.html.trim()) {
      const matched = EMAIL_TEMPLATES.find(
        (t) =>
          t.html.trim() === sourceCampaign.html!.trim() ||
          (t.id && sourceCampaign.html!.includes(t.id)) ||
          (t.name && sourceCampaign.html!.includes(t.name))
      )
      const blocks = matched ? getBlocksForPreset(matched) : convertHtmlToEmailBlocks(sourceCampaign.html)
      setDesignState(blocks.length > 0 ? blocks : null)
      if (/<!doctype|<html|<table\b|<style\b/i.test(sourceCampaign.html) && !matched) {
        setEditorType('rich_code')
      }
    }
    setTemplateKey((k) => k + 1)
    setHydratedFromSource(true)
  }, [hasSourceCampaign, sourceCampaign, hydratedFromSource])

  // Fetch verified domains for sender dropdown
  const { data: domainsRes } = useDomainsQuery()
  const domains = useMemo(() => domainsRes?.data || [], [domainsRes])
  const verifiedDomains = useMemo(() => domains.filter((d) => d.is_verified), [domains])

  // Fetch saved templates from Template section
  const {
    data: templatesRes,
    isLoading: templatesLoading,
    refetch: refetchTemplates,
  } = useTemplatesQuery({ page_size: 100 })

  const savedTemplates: TemplateItem[] = useMemo(() => {
    const raw = templatesRes?.data
    if (Array.isArray(raw)) return raw
    if (raw && typeof raw === 'object' && Array.isArray((raw as any).items)) {
      return (raw as any).items
    }
    return []
  }, [templatesRes])

  const filteredSavedTemplates = useMemo(() => {
    const q = savedTemplateSearch.toLowerCase().trim()
    return savedTemplates.filter((tpl) => {
      if (savedTemplateKindFilter !== 'all' && tpl.kind !== savedTemplateKindFilter) return false
      if (!q) return true
      return (
        tpl.name?.toLowerCase().includes(q) ||
        tpl.subject?.toLowerCase().includes(q) ||
        tpl.kind?.toLowerCase().includes(q)
      )
    })
  }, [savedTemplates, savedTemplateSearch, savedTemplateKindFilter])

  const handleSelectSavedTemplate = (tpl: TemplateItem) => {
    let nextBlocks: EmailBlock[] = []
    if (Array.isArray(tpl.design) && tpl.design.length > 0) {
      nextBlocks = tpl.design as EmailBlock[]
    } else if (tpl.html && tpl.html.trim()) {
      const matched = EMAIL_TEMPLATES.find(
        (t) =>
          t.html.trim() === tpl.html.trim() ||
          (t.id && tpl.html.includes(t.id)) ||
          (t.name && tpl.html.includes(t.name))
      )
      nextBlocks = matched ? getBlocksForPreset(matched) : convertHtmlToEmailBlocks(tpl.html)
    }

    const nextHtml =
      tpl.html && tpl.html.trim()
        ? tpl.html
        : nextBlocks.length > 0
          ? compileBlocksToHtml(nextBlocks)
          : ''

    setSelectedSavedTemplateId(tpl.id)
    setDesignState(nextBlocks.length > 0 ? nextBlocks : null)
    setHtmlContent(nextHtml)
    if (!subject.trim() && tpl.subject) {
      setSubject(tpl.subject)
    }
    setTemplateKey((k) => k + 1)
    onAction(`Loaded template “${tpl.name}” into editor.`)
  }

  const handleSwitchDesignMode = (targetMode: 'visual_builder' | 'rich_code') => {
    if (targetMode === editorType) return

    if (targetMode === 'visual_builder' && editorType === 'rich_code') {
      let targetBlocks: EmailBlock[] = []
      if (designState && Array.isArray(designState) && designState.length > 0) {
        targetBlocks = designState
      } else if (htmlContent && htmlContent.trim()) {
        const matched = EMAIL_TEMPLATES.find(
          (t) =>
            t.html.trim() === htmlContent.trim() ||
            (t.id && htmlContent.includes(t.id)) ||
            (t.name && htmlContent.includes(t.name)) ||
            (t.subject && htmlContent.includes(t.subject))
        )
        targetBlocks = matched ? getBlocksForPreset(matched) : convertHtmlToEmailBlocks(htmlContent)
      }
      setDesignState(targetBlocks.length > 0 ? targetBlocks : null)
      setTemplateKey((k) => k + 1)
    } else if (targetMode === 'rich_code' && editorType === 'visual_builder') {
      if (designState && Array.isArray(designState) && designState.length > 0) {
        setHtmlContent(compileBlocksToHtml(designState))
      } else {
        setHtmlContent('')
      }
    }

    setEditorType(targetMode)
  }

  // Fetch available tags from contacts
  const [availableTags, setAvailableTags] = useState<string[]>([])
  useEffect(() => {
    contactsApi
      .listTags()
      .then((res) => {
        if (Array.isArray(res?.data)) setAvailableTags(res.data)
      })
      .catch(() => { })
  }, [])

  // Mutations
  const createCampaignMutation = useCreateCampaignMutation()
  const sendCampaignMutation = useSendCampaignMutation()

  const validateUpToStep = (targetStep: number): boolean => {
    setValidationError(null)
    if (targetStep > 0) {
      if (!name.trim()) {
        setValidationError('Please enter a campaign name.')
        setStep(0)
        return false
      }
      if (!subject.trim()) {
        setValidationError('Please enter an email subject line.')
        setStep(0)
        return false
      }
      if (!fromEmail.trim()) {
        setValidationError('Please specify a sender from email address.')
        setStep(0)
        return false
      }
    }
    if (targetStep > 1 && selectedTags.length === 0) {
      setValidationError('Please select at least one audience tag before proceeding.')
      setStep(1)
      return false
    }
    return true
  }

  // Validate step before proceeding
  const handleNextStep = () => {
    if (!validateUpToStep(step + 1)) return
    setStep(step + 1)
  }

  // Save as Draft
  const handleSaveDraft = async () => {
    setValidationError(null)
    const finalHtml =
      editorType === 'visual_builder' && Array.isArray(designState) && designState.length > 0
        ? compileBlocksToHtml(designState)
        : htmlContent
    try {
      const payload: CampaignRequestPayload = {
        name: name.trim() || 'Untitled Campaign',
        subject: subject.trim() || undefined,
        from_name: fromName.trim() || undefined,
        from_email: fromEmail.trim() || undefined,
        reply_to: replyTo.trim() || undefined,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        html: finalHtml || '<p>Default campaign message content.</p>',
        text: textContent || undefined,
        template: selectedSavedTemplateId || sourceCampaign?.template || undefined,
        template_version: sourceCampaign?.template_version || undefined,
      }
      if (isEditDraftMode && initialCampaignId) {
        await updateCampaignMutation.mutateAsync({ campaignId: initialCampaignId, payload })
        onAction(`“${name}” draft updated.`)
      } else {
        await createCampaignMutation.mutateAsync(payload)
        onAction(`“${name}” saved as draft.`)
      }
      router.push('/app/campaigns')
    } catch (err: any) {
      setValidationError(err?.message || 'Failed to save campaign draft.')
    }
  }

  // Send Immediately
  const handleSendNow = async () => {
    if (!validateUpToStep(2)) return
    setValidationError(null)
    const finalHtml =
      editorType === 'visual_builder' && Array.isArray(designState) && designState.length > 0
        ? compileBlocksToHtml(designState)
        : htmlContent
    try {
      const payload: CampaignRequestPayload = {
        name: name.trim() || 'Untitled Campaign',
        subject: subject.trim() || undefined,
        from_name: fromName.trim() || undefined,
        from_email: fromEmail.trim() || undefined,
        reply_to: replyTo.trim() || undefined,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        html: finalHtml || '<p>Default campaign message content.</p>',
        text: textContent || undefined,
        template: selectedSavedTemplateId || sourceCampaign?.template || undefined,
        template_version: sourceCampaign?.template_version || undefined,
      }
      let targetCampaignId: string | undefined
      if (isEditDraftMode && initialCampaignId) {
        await updateCampaignMutation.mutateAsync({ campaignId: initialCampaignId, payload })
        targetCampaignId = initialCampaignId
      } else {
        const created = await createCampaignMutation.mutateAsync(payload)
        targetCampaignId = created?.data?.id
      }
      if (targetCampaignId) {
        await sendCampaignMutation.mutateAsync(targetCampaignId)
        onAction(`“${name}” is now being broadcast to your audience.`)
      } else {
        onAction(`“${name}” saved.`)
      }
      router.push('/app/campaigns')
    } catch (err: any) {
      setValidationError(err?.message || 'Failed to launch campaign.')
    }
  }

  const isSaving = createCampaignMutation.isPending || updateCampaignMutation.isPending || sendCampaignMutation.isPending

  if (hasSourceCampaign && sourceLoading && !hydratedFromSource) {
    return <DetailPageSkeleton />
  }

  return (
    <div className="campaign-builder-page">
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            CAMPAIGNS <span>/</span>{' '}
            {isEditDraftMode ? 'EDIT DRAFT' : isReRunMode ? 'RE-RUN CAMPAIGN' : 'NEW CAMPAIGN'}
          </div>
          <h1>
            {isEditDraftMode
              ? 'Edit Draft Campaign'
              : isReRunMode
                ? 'Re-run Email Campaign'
                : 'Create an Email Campaign'}
          </h1>
          <p>
            {isEditDraftMode
              ? 'Continue configuring your draft campaign details, recipients, and template step by step.'
              : isReRunMode
                ? 'Review and edit the campaign details, recipients, and template through the same creation steps.'
                : 'Configure audience, design your content, and broadcast reliably.'}
          </p>
        </div>
        <Link className="button button-secondary" href="/app/campaigns">
          <ArrowLeft size={14} /> Back to campaigns
        </Link>
      </div>

      {/* Stepper Header */}
      <div className="campaign-stepper">
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            className={index === step ? 'step-current' : index < step ? 'step-complete' : ''}
            onClick={() => {
              if ((hasSourceCampaign || index <= step) && validateUpToStep(index)) {
                setStep(index)
              }
            }}
          >
            <span>{index < step ? <Check size={14} /> : `0${index + 1}`}</span>
            <b>{label}</b>
          </button>
        ))}
      </div>

      {/* Validation alert */}
      {validationError && (
        <div
          className="mt-3 mx-0 mb-4 py-3 px-4 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fee2e2] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] flex items-center gap-2"
        >
          <AlertCircle size={16} />
          <span>{validationError}</span>
        </div>
      )}

      {/* Main Card */}
      <section className={`builder-card ${step === 2 ? 'builder-card-fullscreen' : ''}`}>
        <div className={`builder-main ${step === 2 ? 'builder-main-fullscreen' : ''}`}>
          <div className="eyebrow">STEP 0{step + 1} OF 04</div>
          <h2>{labels[step]}</h2>
          <p>
            {step === 0
              ? 'Give this campaign a title, subject line, and choose your verified sender.'
              : step === 1
                ? 'Select audience tags to target specific subscriber segments.'
                : step === 2
                  ? 'Design your broadcast message using the visual email editor.'
                  : 'Review your complete campaign configuration before launch.'}
          </p>

          {/* STEP 0: DETAILS */}
          {step === 0 && (
            <div className="builder-fields">
              <label>
                <span>
                  Campaign name <span className="text-[#ef4444]">*</span>
                </span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. November Product Launch"
                />
              </label>

              <label>
                <span>
                  Subject line <span className="text-[#ef4444]">*</span>
                </span>
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Introducing our newest features & updates"
                />
              </label>

              <label>
                From Name
                <input
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="Sender name"
                />
              </label>

              <label>
                <span>
                  From Email Address <span className="text-[#ef4444]">*</span>
                </span>
                {verifiedDomains.length > 0 ? (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={fromEmail}
                      onChange={(e) => setFromEmail(e.target.value)}
                      placeholder="hello@yourdomain.com"
                      className="flex-1"
                    />
                    <select
                      className="w-[180px]"
                      aria-label="Pick verified domain"
                      onChange={(e) => {
                        if (e.target.value) {
                          setFromEmail(`hello@${e.target.value}`)
                        }
                      }}
                    >
                      <option value="">Verified domains</option>
                      {verifiedDomains.map((d) => (
                        <option key={d.id} value={d.name}>
                          @{d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <input
                    type="email"
                    required
                    value={fromEmail}
                    onChange={(e) => setFromEmail(e.target.value)}
                    placeholder="support@nanomailer.com"
                  />
                )}
              </label>

              <label className="col-span-full">
                Reply-To Email (Optional)
                <input
                  type="email"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  placeholder="replies@yourdomain.com"
                />
              </label>
            </div>
          )}

          {/* STEP 1: AUDIENCE & TAGS */}
          {step === 1 && (
            <div className="mt-5">
              <div className="mb-4">
                <b className="text-[#0f172a] dark:text-[#f8fafc] text-[14px]">Target Subscribers by Tags:</b>
                <p className="mt-1 mx-0 mb-3 text-[#64748b] dark:text-[#94a3b8] text-[13px]">
                  If no tags are selected, the campaign will be delivered to all subscribed contacts in your workspace.
                </p>
              </div>

              {availableTags.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-5">
                  {availableTags.map((tag) => {
                    const isSelected = selectedTags.includes(tag)
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedTags(selectedTags.filter((t) => t !== tag))
                          } else {
                            setSelectedTags([...selectedTags, tag])
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 py-[7px] px-3.5 rounded-[8px] text-[13px] font-medium cursor-pointer transition-all duration-150 ${(isSelected) ? "border border-solid border-[#2563eb]" : "border border-solid border-[#cbd5e1] dark:border-[#475569]"} ${(isSelected) ? "bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)]" : "bg-[#ffffff] dark:bg-[#111827]"} ${(isSelected) ? "text-[#1d4ed8] dark:text-[#93c5fd]" : "text-[#334155] dark:text-[#cbd5e1]"}`}
                      >
                        <Tag size={13} color={isSelected ? '#2563eb' : '#64748b'} />
                        <span>{tag}</span>
                        {isSelected && <Check size={13} />}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div
                  className="p-6 text-center bg-[#f8fafc] dark:bg-[#0f172a] rounded-[8px] border border-dashed border-[#cbd5e1] dark:border-[#475569] mb-5"
                >
                  <Users size={24} color="#64748b" className="mt-0 mx-auto mb-2" />
                  <p className="m-0 text-[#475569] dark:text-[#cbd5e1] text-[13.5px]">
                    All active subscribers will receive this campaign.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: EMAIL DESIGN */}
          {step === 2 && (
            <div className="mt-4 flex flex-col gap-4">
              {/* Design Toolbar: Mode Switcher + Saved Templates Toggle */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px]"
              >
                <div className="builder-mode-switcher-tabs">
                  <button
                    type="button"
                    className={`mode-tab-btn ${editorType === 'visual_builder' ? 'active' : ''}`}
                    onClick={() => handleSwitchDesignMode('visual_builder')}
                  >
                    <LayoutTemplate size={14} /> Visual Drag &amp; Drop Builder
                  </button>
                  <button
                    type="button"
                    className={`mode-tab-btn ${editorType === 'rich_code' ? 'active' : ''}`}
                    onClick={() => handleSwitchDesignMode('rich_code')}
                  >
                    <Code2 size={14} /> Rich Text &amp; HTML Code
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {selectedSavedTemplateId && (
                    <span
                      className="text-[12px] font-semibold text-[#1d4ed8] dark:text-[#93c5fd] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)] py-1 px-2.5 rounded-full inline-flex items-center gap-[5px]"
                    >
                      <Check size={12} />
                      {savedTemplates.find((t) => t.id === selectedSavedTemplateId)?.name || 'Template Loaded'}
                    </span>
                  )}
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => setShowSavedTemplates((prev) => !prev)}
                  >
                    <FileText size={14} />
                    <span>
                      {showSavedTemplates
                        ? `Hide Saved Templates (${savedTemplates.length})`
                        : `Saved Templates (${savedTemplates.length})`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Saved Templates Selector List */}
              {showSavedTemplates && (
                <div
                  className="border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px] bg-[#ffffff] dark:bg-[#111827] p-4 shadow-[0_2px_10px_rgba(15,_23,_42,_0.03)]"
                >
                  <div
                    className="flex flex-wrap items-center justify-between gap-2.5 mb-3"
                  >
                    <div>
                      <strong className="block text-[14.5px] text-[#0f172a] dark:text-[#f8fafc]">
                        Saved Templates Library
                      </strong>
                      <small className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                        Select any saved template from your Templates section to load and customize it in the editor below.
                      </small>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="relative">
                        <Search
                          size={13}
                          className="absolute left-2.5 top-[50%] text-[#94a3b8]" style={{ transform: 'translateY(-50%)' }}
                        />
                        <input
                          type="text"
                          placeholder="Search saved templates…"
                          value={savedTemplateSearch}
                          onChange={(e) => setSavedTemplateSearch(e.target.value)}
                          className="pt-1.5 pr-2.5 pb-1.5 pl-7 text-[12.5px] border border-solid border-[#cbd5e1] dark:border-[#475569] rounded-[7px] min-w-[190px]"
                        />
                      </div>

                      <select
                        value={savedTemplateKindFilter}
                        onChange={(e) =>
                          setSavedTemplateKindFilter(e.target.value as 'all' | 'marketing' | 'transactional')
                        }
                        className="py-1.5 px-2.5 text-[12.5px] border border-solid border-[#cbd5e1] dark:border-[#475569] rounded-[7px] bg-[#ffffff] dark:bg-[#111827]"
                      >
                        <option value="all">All categories</option>
                        <option value="marketing">Marketing</option>
                        <option value="transactional">Transactional</option>
                      </select>

                      <button
                        type="button"
                        className="button button-secondary button-sm"
                        onClick={() => refetchTemplates()}
                        title="Refresh saved templates"
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>
                  </div>

                  {templatesLoading ? (
                    <CardsGridSkeleton count={3} columns={3} cardHeight={110} />
                  ) : filteredSavedTemplates.length === 0 ? (
                    <div
                      className="p-5 text-center bg-[#f8fafc] dark:bg-[#0f172a] rounded-[8px] border border-dashed border-[#cbd5e1] dark:border-[#475569] text-[#64748b] dark:text-[#94a3b8] text-[13px]"
                    >
                      {savedTemplates.length === 0
                        ? 'No saved templates yet. Create templates in the Templates section or design directly below.'
                        : 'No saved templates match your search filter.'}
                    </div>
                  ) : (
                    <div
                      className="grid grid-cols-[repeat(auto-fill,_minmax(240px,_1fr))] gap-2.5 max-h-[240px] overflow-y-auto pr-0.5"
                    >
                      {filteredSavedTemplates.map((tpl) => {
                        const isSelected = selectedSavedTemplateId === tpl.id
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => handleSelectSavedTemplate(tpl)}
                            className={`flex flex-col justify-between gap-2 py-3 px-3.5 rounded-[9px] cursor-pointer text-left transition-colors duration-150 ${(isSelected) ? "border-[1.5px] border-solid border-[#2563eb]" : "border border-solid border-[#e2e8f0] dark:border-[#475569]"} ${(isSelected) ? "bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)]" : "bg-[#ffffff] dark:bg-[#111827]"}`}
                          >
                            <div className="w-full">
                              <div
                                className="flex items-center justify-between gap-1.5 mb-1"
                              >
                                <span
                                  className={`text-[10.5px] font-bold uppercase py-0.5 px-[7px] rounded-full ${(tpl.kind === 'transactional') ? "bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)]" : "bg-[#eef2ff] dark:bg-[rgba(59,130,246,0.15)]"} ${(tpl.kind === 'transactional') ? "text-[#15803d] dark:text-[#6ee7b7]" : "text-[#4338ca]"}`}
                                >
                                  {tpl.kind || 'marketing'}
                                </span>
                                <span className="text-[11px] text-[#94a3b8] font-semibold">
                                  v{tpl.version || 1}
                                </span>
                              </div>
                              <strong
                                className="block text-[13.5px] text-[#0f172a] dark:text-[#f8fafc] overflow-hidden text-ellipsis whitespace-nowrap"
                              >
                                {tpl.name}
                              </strong>
                              <small
                                className="block text-[12px] text-[#64748b] dark:text-[#94a3b8] overflow-hidden text-ellipsis whitespace-nowrap mt-0.5"
                              >
                                {tpl.subject || 'No subject line'}
                              </small>
                            </div>

                            <div
                              className={`flex items-center justify-between w-full pt-1.5 border-t border-t-[#f1f5f9] text-[12px] font-semibold ${(isSelected) ? "text-[#1d4ed8] dark:text-[#93c5fd]" : "text-[#2563eb]"}`}
                            >
                              <span>{isSelected ? 'Loaded in Editor' : 'Use & Edit Template'}</span>
                              {isSelected ? <Check size={13} /> : <ArrowRight size={13} />}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Active Email Designer: Visual Drag & Drop Builder OR Rich Text & HTML Code */}
              {editorType === 'visual_builder' ? (
                <VisualEmailBuilder
                  key={`campaign_visual_${selectedSavedTemplateId || 'custom'}_${templateKey}`}
                  initialDesign={designState}
                  initialHtml={htmlContent}
                  onChange={({ html, design }) => {
                    setHtmlContent(html)
                    setDesignState(design)
                  }}
                  onAction={onAction}
                />
              ) : (
                <div className="template-editor-frame">
                  <EmailEditor
                    key={`campaign_rich_${selectedSavedTemplateId || 'custom'}_${templateKey}`}
                    onAction={onAction}
                    subject={subject || name}
                    startEmpty={!htmlContent}
                    initialHtml={htmlContent || undefined}
                    initialPlainText={textContent || undefined}
                    onChange={({ html, text }) => {
                      setHtmlContent(html)
                      setTextContent(text)
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 3: REVIEW & LAUNCH */}
          {step === 3 && (
            <div className="mt-5">
              <div className="review-summary">
                <div>
                  <span>Campaign Name</span>
                  <b>{name || 'Untitled Campaign'}</b>
                </div>
                <div>
                  <span>Subject Line</span>
                  <b>{subject || 'No subject'}</b>
                </div>
                <div>
                  <span>Sender Address</span>
                  <b>{fromName ? `${fromName} <${fromEmail}>` : fromEmail}</b>
                </div>
                <div>
                  <span>Audience</span>
                  <b>
                    {selectedTags.length > 0 ? `Tags: ${selectedTags.join(', ')}` : 'All Workspace Contacts'}
                  </b>
                </div>
                <div>
                  <span>Content</span>
                  <b>{htmlContent ? `${htmlContent.length} bytes HTML prepared` : 'Ready'}</b>
                </div>
              </div>

              <div
                className="py-3.5 px-4 bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)] border border-solid border-[#bbf7d0] dark:border-[rgba(16,185,129,0.35)] rounded-[8px] mt-4 flex items-center gap-2.5"
              >
                <Check size={18} color="#15803d" />
                <span className="text-[#15803d] dark:text-[#6ee7b7] text-[13.5px] font-medium">
                  All requirements verified. You can save this campaign as a draft or broadcast it immediately.
                </span>
              </div>
            </div>
          )}

          {/* Wizard Actions Footer */}
          <div className="builder-actions mt-6" >
            {step > 0 && (
              <button
                type="button"
                className="button button-secondary"
                disabled={isSaving}
                onClick={() => setStep(step - 1)}
              >
                Back
              </button>
            )}
            <span />
            {step < 3 ? (
              <button type="button" className="button button-primary" onClick={handleNextStep}>
                Continue <ArrowRight size={15} />
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={isSaving}
                  onClick={handleSaveDraft}
                >
                  {createCampaignMutation.isPending ? (
                    <>
                      <Loader2 size={14} className="spin" /> Saving…
                    </>
                  ) : (
                    'Save as draft'
                  )}
                </button>
                <button
                  type="button"
                  className="button button-primary"
                  disabled={isSaving}
                  onClick={handleSendNow}
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={14} className="spin" /> Sending…
                    </>
                  ) : (
                    <>
                      <Send size={15} /> Send campaign now
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Wizard Sidebar Tip */}
        {step !== 2 && (
          <aside className="builder-aside">
            <span className="builder-aside-icon">
              <Sparkles size={18} />
            </span>
            <h3>Deliver thoughtful email.</h3>
            <p>
              Targeting subscribers by tags yields up to 40% higher open rates. Make sure your sending domain is verified for maximum deliverability.
            </p>
            <div className="builder-aside-tip">
              <Globe2 size={15} />
              <span>
                <b>Verified Domains</b>
                <small>{verifiedDomains.length} domains active in workspace</small>
              </span>
            </div>
            <Link href="/app/domains" className="text-link">
              Manage domains <ArrowRight size={13} />
            </Link>
          </aside>
        )}
      </section>
    </div>
  )
}

/* =========================================================================
   CAMPAIGN REPORT VIEW (/app/campaigns/{id}/report)
   ========================================================================= */
function CampaignReportView({
  campaignId,
  onAction,
}: {
  campaignId: string
  onAction: (msg: string) => void
}) {
  const router = useRouter()
  const { data: campaignRes, isLoading, isFetching, error, refetch } = useCampaignByIdQuery(campaignId)
  const campaign = campaignRes?.data

  const sendMutation = useSendCampaignMutation()

  const handleSend = async () => {
    if (!campaign) return
    try {
      await sendMutation.mutateAsync(campaign.id)
      onAction(`“${campaign.name}” sent!`)
      refetch()
    } catch (err: any) {
      onAction(`Failed to send: ${err?.message || 'Error'}`)
    }
  }

  if (isLoading || (isFetching && !campaign)) {
    return <DetailPageSkeleton />
  }

  if (error || !campaign) {
    return (
      <div className="p-10 text-center">
        <AlertCircle size={32} color="#dc2626" className="mt-0 mx-auto mb-3" />
        <h2 className="text-[18px] text-[#0f172a] dark:text-[#f8fafc]">Campaign Not Found</h2>
        <p className="text-[#64748b] dark:text-[#94a3b8] mb-5">
          {error?.message || 'The requested campaign could not be retrieved.'}
        </p>
        <Link href="/app/campaigns" className="button button-primary">
          <ArrowLeft size={14} /> Back to campaigns
        </Link>
      </div>
    )
  }

  const stats = campaign.stats || {}
  const totalSent = stats.total ?? stats.sent ?? 0
  const delivered = stats.delivered ?? 0
  const opened = stats.opened ?? 0
  const clicked = stats.clicked ?? 0
  const bounced = stats.bounced ?? 0
  const failed = stats.failed ?? 0

  const deliveryRate = totalSent > 0 ? Math.round((delivered / totalSent) * 100) : 100
  const openRateDisplay = delivered > 0 ? `${Math.round((opened / delivered) * 100)}%` : '—'
  const clickRateDisplay = delivered > 0 ? `${Math.round((clicked / delivered) * 100)}%` : '—'

  return (
    <>
      <div className="page-heading-row">
        <div className="min-w-0 flex-1">
          <div className="page-eyebrow">
            <Link href="/app/campaigns">CAMPAIGNS</Link> <span>/</span> REPORT
          </div>
          <h1>{campaign.name}</h1>
          <p>
            Subject: <b>{campaign.subject || '—'}</b> · Sent {formatDate(campaign.sent_at || campaign.created_at)}
          </p>
        </div>
        <div
          className="page-heading-actions shrink-0 flex-nowrap whitespace-nowrap items-center"

        >
          <Link href="/app/campaigns" className="button button-secondary">
            <ArrowLeft size={14} /> All campaigns
          </Link>
          {campaign.status === 'draft' ? (
            <button
              type="button"
              className="button button-primary"
              disabled={sendMutation.isPending}
              onClick={handleSend}
            >
              {sendMutation.isPending ? <Loader2 size={14} className="spin" /> : <Send size={14} />}
              <span>Send campaign</span>
            </button>
          ) : (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => router.push(`/app/campaigns/${campaign.id}/re-run`)}
            >
              <RotateCw size={14} />
              <span>Re-run campaign</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <section className="analytics-metrics grid grid-cols-[repeat(auto-fit,_minmax(200px,_1fr))] gap-3.5 mb-6" >
        <article className="stat-card p-4 bg-[#fff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px]" >
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[13px] mb-1.5">Total Sent</div>
          <b className="text-[24px] text-[#0f172a] dark:text-[#f8fafc]">{totalSent.toLocaleString()}</b>
          <div className="text-[#15803d] dark:text-[#6ee7b7] text-[12px] mt-1">
            {deliveryRate}% delivered
          </div>
        </article>
        <article className="stat-card p-4 bg-[#fff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px]" >
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[13px] mb-1.5">Delivered</div>
          <b className="text-[24px] text-[#059669]">{delivered.toLocaleString()}</b>
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[12px] mt-1">
            {bounced} bounced
          </div>
        </article>
        <article className="stat-card p-4 bg-[#fff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px]" >
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[13px] mb-1.5">Opens (Rate)</div>
          <b className="text-[24px] text-[#2563eb]">{openRateDisplay}</b>
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[12px] mt-1">
            {opened.toLocaleString()} opens (approx.; images may be blocked)
          </div>
        </article>
        <article className="stat-card p-4 bg-[#fff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px]" >
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[13px] mb-1.5">Clicks (Rate)</div>
          <b className="text-[24px] text-[#7c3aed]">{clickRateDisplay}</b>
          <div className="text-[#64748b] dark:text-[#94a3b8] text-[12px] mt-1">
            {clicked.toLocaleString()} link clicks (reliable)
          </div>
        </article>
      </section>

      {/* Campaign Activity Progress Bars (Original Postman API stats) */}
      {(() => {
        const recipientsTotal = stats.recipients ?? 0
        const queuedCount = stats.queued ?? 0
        const sentInFlight = stats.sent ?? 0
        const deferredCount = stats.deferred ?? 0
        const deliveredCount = stats.delivered ?? 0
        const bouncedCount = stats.bounced ?? 0
        const failedCount = stats.failed ?? 0
        const dispatchedCount = sentInFlight + deferredCount + deliveredCount + bouncedCount + failedCount
        const baseTotal = Math.max(recipientsTotal, queuedCount + dispatchedCount, 1)
        const hasStats = recipientsTotal > 0 || queuedCount > 0 || dispatchedCount > 0

        const statusLower = (campaign.status || '').toLowerCase()
        const isDraft = statusLower === 'draft' && !hasStats
        const isSentPhase = !isDraft && (dispatchedCount > 0 || Boolean(campaign.sent_at) || statusLower === 'sending' || statusLower === 'sent')
        const hasTerminalDelivery = deliveredCount > 0 || bouncedCount > 0 || failedCount > 0
        const deliveryCompleted = hasStats && queuedCount === 0 && sentInFlight === 0 && deferredCount === 0 && hasTerminalDelivery

        const deliveredRatio = hasStats ? Math.round((deliveredCount / baseTotal) * 100) : 0
        const overallProgress = isDraft
          ? 0
          : deliveryCompleted
            ? 100
            : hasStats
              ? Math.max(25, Math.min(99, deliveredRatio || (isSentPhase ? 55 : 25)))
              : isSentPhase
                ? 50
                : 20

        const queuedAt = campaign.created_at || null
        const sentAt = campaign.sent_at || null
        const deliveredAt = hasTerminalDelivery ? campaign.updated_at || null : null

        const queuedToSentDuration = formatDurationBetween(queuedAt, sentAt)
        const sentToDeliveredDuration = hasTerminalDelivery
          ? formatDurationBetween(sentAt || queuedAt, deliveredAt)
          : null
        const queuedToDeliveredDuration = hasTerminalDelivery
          ? formatDurationBetween(queuedAt, deliveredAt)
          : null

        const steps: [ActivityStepItem, ActivityStepItem, ActivityStepItem] = [
          {
            id: 'queued',
            label: 'Queued',
            subtitle: `${queuedCount.toLocaleString()} queued · ${recipientsTotal.toLocaleString()} recipients`,
            timestamp: queuedAt,
            state: isDraft ? 'pending' : isSentPhase ? 'completed' : 'active',
          },
          {
            id: 'sent',
            label: 'Sent',
            subtitle: `${dispatchedCount.toLocaleString()} / ${recipientsTotal.toLocaleString()} dispatched`,
            timestamp: sentAt,
            state: deliveryCompleted ? 'completed' : isSentPhase ? 'active' : 'pending',
          },
          {
            id: 'delivered',
            label: 'Delivered',
            subtitle: `${deliveredCount.toLocaleString()} / ${recipientsTotal.toLocaleString()} delivered (${deliveredRatio}%)`,
            timestamp: deliveredAt,
            state:
              deliveryCompleted && deliveredCount === 0 && bouncedCount + failedCount > 0
                ? 'error'
                : deliveryCompleted
                  ? 'completed'
                  : hasTerminalDelivery
                    ? 'active'
                    : 'pending',
          },
        ]

        const coreStatKeys = new Set(['recipients', 'total', 'queued', 'sent', 'deferred', 'delivered', 'bounced', 'failed'])
        const extraStatusBars: ActivityProgressItem[] = Object.entries(stats as Record<string, unknown>)
          .filter(([key, val]) => !coreStatKeys.has(key) && typeof val === 'number' && val > 0)
          .map(([key, val]) => {
            const count = val as number
            const lower = key.toLowerCase()
            const tone: ActivityProgressItem['tone'] =
              lower.includes('open') || lower.includes('click')
                ? 'violet'
                : lower.includes('defer') || lower.includes('pending') || lower.includes('retry')
                  ? 'amber'
                  : lower.includes('bounce') || lower.includes('fail') || lower.includes('reject') || lower.includes('spam') || lower.includes('complain') || lower.includes('unsub')
                    ? 'red'
                    : 'blue'
            const label = key
              .replace(/[_-]+/g, ' ')
              .replace(/\b\w/g, (ch) => ch.toUpperCase())
            return {
              id: `extra_${key}`,
              label,
              count,
              percent: hasStats ? (count / baseTotal) * 100 : 0,
              tone,
              hint: `of ${recipientsTotal.toLocaleString()} recipients`,
            }
          })

        const campaignActivityItems: ActivityProgressItem[] = [
          {
            id: 'queued',
            label: 'Queued',
            count: queuedCount,
            percent: hasStats ? (queuedCount / baseTotal) * 100 : 0,
            tone: 'slate',
          },
          {
            id: 'sent',
            label: 'Sent (In Transit)',
            count: sentInFlight,
            percent: hasStats ? (sentInFlight / baseTotal) * 100 : 0,
            tone: 'blue',
          },
          {
            id: 'delivered',
            label: 'Delivered',
            count: deliveredCount,
            percent: hasStats ? (deliveredCount / baseTotal) * 100 : 0,
            tone: 'emerald',
            hint: `of ${recipientsTotal.toLocaleString()} recipients`,
          },
          ...(deferredCount > 0 || 'deferred' in stats
            ? [
              {
                id: 'deferred',
                label: 'Deferred',
                count: deferredCount,
                percent: hasStats ? (deferredCount / baseTotal) * 100 : 0,
                tone: 'amber' as const,
              },
            ]
            : []),
          {
            id: 'bounced',
            label: 'Bounced',
            count: bouncedCount,
            percent: hasStats ? (bouncedCount / baseTotal) * 100 : 0,
            tone: 'red',
          },
          {
            id: 'failed',
            label: 'Failed',
            count: failedCount,
            percent: hasStats ? (failedCount / baseTotal) * 100 : 0,
            tone: 'red',
          },
          ...extraStatusBars,
        ]

        return (
          <section className="data-panel p-6 mb-6 bg-[#fff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[16px] m-0 text-[#0f172a] dark:text-[#f8fafc]">Campaign Activity</h2>
                <p className="text-[13px] mt-1 mb-0 text-[#64748b] dark:text-[#94a3b8]">
                  Step-wise Queued, Sent &amp; Delivered progress from Campaign API stats.
                </p>
              </div>
              <StatusBadge status={campaign.status || 'Draft'} />
            </div>
            <StepwiseActivityProgress
              title="Delivery Pipeline"
              subtitle="Live transition timing & recipient distribution"
              steps={steps}
              queuedToSentDuration={queuedToSentDuration}
              sentToDeliveredDuration={sentToDeliveredDuration}
              queuedToDeliveredDuration={queuedToDeliveredDuration}
              progressPercent={overallProgress}
              progressTone={
                deliveryCompleted && deliveredCount === 0 && bouncedCount + failedCount > 0
                  ? 'red'
                  : deliveryCompleted
                    ? 'emerald'
                    : 'blue'
              }
            >
              <ActivityProgressBarList items={campaignActivityItems} />
            </StepwiseActivityProgress>
          </section>
        )
      })()}

      {/* Campaign Details & HTML Preview Card */}
      <section className="data-panel p-6 bg-[#fff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px]" >
        <h2 className="text-[16px] mt-0 mx-0 mb-4 text-[#0f172a] dark:text-[#f8fafc]">Message Preview</h2>
        <div className="grid grid-cols-[repeat(auto-fit,_minmax(240px,_1fr))] gap-4 mb-5 text-[13.5px]">
          <div>
            <span className="text-[#64748b] dark:text-[#94a3b8]">From: </span>
            <b>{campaign.from_name ? `${campaign.from_name} <${campaign.from_email}>` : campaign.from_email || '—'}</b>
          </div>
          <div>
            <span className="text-[#64748b] dark:text-[#94a3b8]">Status: </span>
            <b className="capitalize">{campaign.status}</b>
          </div>
          <div>
            <span className="text-[#64748b] dark:text-[#94a3b8]">Subject: </span>
            <b>{campaign.subject || '—'}</b>
          </div>
          <div>
            <span className="text-[#64748b] dark:text-[#94a3b8]">Target Tags: </span>
            <b>{Array.isArray(campaign.tags) && campaign.tags.length > 0 ? campaign.tags.join(', ') : 'All audience'}</b>
          </div>
        </div>

        {campaign.html ? (
          <div
            className="border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[8px] p-6 bg-[#f8fafc] dark:bg-[#0f172a] max-h-[500px] overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: campaign.html }}
          />
        ) : (
          <div className="p-6 text-center text-[#64748b] dark:text-[#94a3b8] bg-[#f8fafc] dark:bg-[#0f172a] rounded-[8px]">
            No HTML content preview available for this campaign.
          </div>
        )}
      </section>
    </>
  )
}
