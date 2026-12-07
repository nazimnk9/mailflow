'use client'

import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Loader2,
  Pencil,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Webhook,
  X,
} from '@/components/solar-icons'
import { TableSkeleton } from '@/components/skeleton-loader'
import { formatApiErrorMessage } from '@/lib/api-client'
import {
  WEBHOOK_EVENT_TYPES,
  type WebhookItem,
} from '@/lib/api/webhooks'
import { authToken } from '@/lib/auth-token'
import {
  useAddWebhookMutation,
  useDeleteWebhookMutation,
  useTestWebhookMutation,
  useUpdateWebhookMutation,
  useWebhooksQuery,
} from '@/lib/hooks/use-webhooks-query'
import { useWorkspacesQuery } from '@/lib/hooks/use-workspaces-query'

const MAX_WEBHOOKS = 5

const SAMPLE_WEBHOOK_PAYLOAD = `{
  "id": "6c1d0c0e-3f4b-4a5e-9d2c-7b8a9f0e1d2c",
  "type": "mail.delivered",
  "created_at": "2026-12-07T10:15:30.123456+00:00",
  "data": {
    "mail_id": "...",
    "campaign_id": null,
    "to": ["customer@example.com"],
    "subject": "Your order has shipped",
    "status": "delivered",
    "recipient": "customer@example.com",
    "dsn": "2.0.0",
    "response": "250 2.0.0 OK"
  }
}`

const SIGNATURE_SNIPPET = `import crypto from 'node:crypto'

function verifyNanoMailerWebhook(rawBody: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=')))
  const t = Number(parts.t)
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false // reject > 5 min old
  const expected = crypto.createHmac('sha256', secret).update(\`\${t}.\${rawBody}\`).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1 || ''))
}`

export function WebhooksPage({ onAction }: { onAction: (message: string) => void }) {
  const { data: workspacesRes } = useWorkspacesQuery()
  const isOwner = useMemo(() => {
    const list = workspacesRes?.data?.workspaces ?? []
    const storedId = typeof window !== 'undefined' ? authToken.getWorkspaceId() : null
    const active = list.find((w) => w.id === storedId) ?? list[0]
    return active?.access === 'owner'
  }, [workspacesRes])

  const { data: webhooksRes, isLoading } = useWebhooksQuery()
  const webhooks: WebhookItem[] = useMemo(
    () => (Array.isArray(webhooksRes?.data) ? webhooksRes.data : []),
    [webhooksRes]
  )

  const addMutation = useAddWebhookMutation()
  const updateMutation = useUpdateWebhookMutation()
  const deleteMutation = useDeleteWebhookMutation()
  const testMutation = useTestWebhookMutation()

  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<WebhookItem | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    'mail.delivered',
    'mail.bounced',
  ])
  const [formError, setFormError] = useState<string | null>(null)

  const [createdSecret, setCreatedSecret] = useState<string | null>(null)
  const [copiedSecret, setCopiedSecret] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<WebhookItem | null>(null)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const atLimit = webhooks.length >= MAX_WEBHOOKS

  const openAddModal = () => {
    setEditTarget(null)
    setUrlInput('https://')
    setSelectedEvents(['mail.delivered', 'mail.bounced'])
    setFormError(null)
    setFormOpen(true)
  }

  const openEditModal = (wh: WebhookItem) => {
    setEditTarget(wh)
    setUrlInput(wh.url)
    setSelectedEvents(Array.isArray(wh.events) ? [...wh.events] : [])
    setFormError(null)
    setFormOpen(true)
  }

  const toggleEvent = (evt: string) => {
    setSelectedEvents((prev) =>
      prev.includes(evt) ? prev.filter((e) => e !== evt) : [...prev, evt]
    )
  }

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedUrl = urlInput.trim()
    if (!trimmedUrl.startsWith('https://')) {
      setFormError('The URL must start with https://.')
      return
    }
    if (selectedEvents.length === 0) {
      setFormError('Select at least one event type.')
      return
    }
    setFormError(null)

    try {
      if (editTarget) {
        const res = await updateMutation.mutateAsync({
          webhookId: editTarget.id,
          payload: { url: trimmedUrl, events: selectedEvents },
        })
        onAction(res?.message || 'Webhook saved.')
        setFormOpen(false)
      } else {
        const res = await addMutation.mutateAsync({
          url: trimmedUrl,
          events: selectedEvents,
        })
        if (res?.data?.secret) {
          setCreatedSecret(res.data.secret)
          setCopiedSecret(false)
        }
        onAction(
          res?.message || 'Webhook added. Copy the signing secret now, it won’t be shown again.'
        )
        setFormOpen(false)
      }
    } catch (err: unknown) {
      setFormError(formatApiErrorMessage(err, 'Failed to save webhook.'))
    }
  }

  const handleToggleEnabled = async (wh: WebhookItem) => {
    setTogglingId(wh.id)
    try {
      const res = await updateMutation.mutateAsync({
        webhookId: wh.id,
        payload: { is_enabled: !wh.is_enabled },
      })
      onAction(res?.message || 'Webhook saved.')
    } catch (err: unknown) {
      onAction(formatApiErrorMessage(err, 'Failed to update webhook status.'))
    } finally {
      setTogglingId(null)
    }
  }

  const handleTestWebhook = async (wh: WebhookItem) => {
    setTestingId(wh.id)
    try {
      const res = await testMutation.mutateAsync(wh.id)
      onAction(
        res?.message ||
          `Test event delivered (${res?.data?.status_code ?? 200}).`
      )
    } catch (err: unknown) {
      onAction(formatApiErrorMessage(err, 'Webhook test delivery failed.'))
    } finally {
      setTestingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      const res = await deleteMutation.mutateAsync(deleteTarget.id)
      onAction(res?.message || 'Webhook deleted.')
      setDeleteTarget(null)
    } catch (err: unknown) {
      onAction(formatApiErrorMessage(err, 'Failed to delete webhook.'))
    }
  }

  const handleCopySecret = async () => {
    if (!createdSecret) return
    try {
      await navigator.clipboard.writeText(createdSecret)
      setCopiedSecret(true)
      onAction('Webhook signing secret copied to clipboard.')
      setTimeout(() => setCopiedSecret(false), 2000)
    } catch {
      onAction('Could not copy secret.')
    }
  }

  return (
    <>
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            DEVELOPER TOOLS <span>/</span> WEBHOOKS
          </div>
          <h1>Webhooks</h1>
          <p>
            Register up to {MAX_WEBHOOKS} HTTPS endpoints to receive signed real-time mail event notifications.
          </p>
        </div>
        {isOwner && (
          <div className="page-heading-actions">
            <button
              type="button"
              className="button button-primary"
              disabled={atLimit}
              title={atLimit ? `You can add up to ${MAX_WEBHOOKS} webhooks.` : 'Add a new webhook endpoint'}
              onClick={openAddModal}
            >
              <Plus size={14} />
              <span>Add webhook {atLimit ? `(${webhooks.length}/${MAX_WEBHOOKS})` : ''}</span>
            </button>
          </div>
        )}
      </div>

      {/* Show signing secret ONCE right after creating */}
      {createdSecret && (
        <div
          className="mb-5 p-4 rounded-[12px] bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] border border-solid border-[#fde68a] dark:border-[rgba(245,158,11,0.35)] text-[#92400e] dark:text-[#fbbf24]"
          role="status"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <strong className="text-[14px] flex items-center gap-2">
              <ShieldCheck size={16} />
              Copy your webhook signing secret now — it won&apos;t be shown again
            </strong>
            <button
              type="button"
              className="text-[12px] bg-transparent border-0 cursor-pointer text-inherit underline"
              onClick={() => setCreatedSecret(null)}
            >
              Dismiss
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <code className="flex-1 min-w-[200px] px-3 py-2 rounded-[8px] bg-[#ffffff] dark:bg-[#0f172a] text-[#0f172a] dark:text-[#f8fafc] border border-solid border-[#fde68a] dark:border-[#475569] font-mono text-[13px] break-all">
              {createdSecret}
            </code>
            <button
              type="button"
              className="button button-primary button-sm"
              onClick={handleCopySecret}
            >
              {copiedSecret ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedSecret ? 'Copied' : 'Copy secret'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Webhooks List */}
      <section className="data-panel p-5 mb-6 bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px]">
        {isLoading ? (
          <TableSkeleton rows={3} columns={4} />
        ) : webhooks.length === 0 ? (
          <div className="p-10 text-center text-[#64748b] dark:text-[#94a3b8]">
            <Webhook size={30} className="mx-auto mb-2.5 text-slate-400" />
            <p className="mt-0 mb-3 text-[14px]">
              No webhooks configured yet. Add an HTTPS URL to receive real-time delivery and tracking events.
            </p>
            {isOwner && (
              <button type="button" className="button button-primary" onClick={openAddModal}>
                <Plus size={14} /> Add first webhook
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {webhooks.map((wh) => (
              <article
                key={wh.id}
                className="p-4 rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <strong className="font-mono text-[13.5px] text-[#0f172a] dark:text-[#f8fafc] break-all">
                      {wh.url}
                    </strong>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        wh.is_enabled
                          ? 'bg-[#ecfdf5] dark:bg-[rgba(16,185,129,0.14)] text-[#15803d] dark:text-[#6ee7b7]'
                          : 'bg-[#f1f5f9] dark:bg-[#1e293b] text-[#64748b] dark:text-[#94a3b8]'
                      }`}
                    >
                      {wh.is_enabled ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(wh.events || []).map((evt) => (
                      <span
                        key={evt}
                        className="px-2 py-0.5 rounded-[5px] text-[11.5px] font-mono bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#1d4ed8] dark:text-[#93c5fd] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)]"
                      >
                        {evt}
                      </span>
                    ))}
                  </div>
                </div>

                {isOwner && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="inline-flex items-center gap-1.5 text-[12px] text-[#475569] dark:text-[#cbd5e1] cursor-pointer mr-1">
                      <input
                        type="checkbox"
                        checked={wh.is_enabled}
                        disabled={togglingId === wh.id}
                        onChange={() => handleToggleEnabled(wh)}
                        className="w-4 h-4 accent-[#1374f8] cursor-pointer"
                      />
                      <span>{wh.is_enabled ? 'Enabled' : 'Paused'}</span>
                    </label>
                    <button
                      type="button"
                      className="button button-secondary button-sm"
                      disabled={testingId === wh.id}
                      onClick={() => handleTestWebhook(wh)}
                    >
                      {testingId === wh.id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Send size={13} />
                      )}
                      <span>Send test</span>
                    </button>
                    <button
                      type="button"
                      className="button button-secondary button-sm"
                      onClick={() => openEditModal(wh)}
                      aria-label="Edit webhook"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="button button-secondary button-sm text-[#dc2626] dark:text-[#fca5a5]"
                      onClick={() => setDeleteTarget(wh)}
                      aria-label="Delete webhook"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* What we send & Check the signature */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="data-panel p-5 bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px]">
          <div className="flex items-center gap-2 mb-2">
            <Code2 size={16} className="text-blue-600" />
            <h2 className="text-[15px] m-0 text-[#0f172a] dark:text-[#f8fafc]">
              What we send
            </h2>
          </div>
          <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0 mb-3">
            Headers: <code>X-NanoMailer-Event</code> and{' '}
            <code>X-NanoMailer-Signature: t=&lt;unix&gt;,v1=&lt;hex&gt;</code>. Non-2xx responses retry 5 times (1, 2, 4, 8, 16 min).
          </p>
          <pre className="p-3.5 rounded-[8px] bg-[#0f172a] text-[#e2e8f0] font-mono text-[12px] overflow-x-auto m-0 leading-[1.5]">
            {SAMPLE_WEBHOOK_PAYLOAD}
          </pre>
        </section>

        <section className="data-panel p-5 bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px]">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck size={16} className="text-emerald-600" />
            <h2 className="text-[15px] m-0 text-[#0f172a] dark:text-[#f8fafc]">
              Check the signature
            </h2>
          </div>
          <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0 mb-3">
            Verify HMAC-SHA256 of <code>&lt;t&gt;.&lt;raw body&gt;</code> with your signing secret and reject timestamps older than 5 minutes.
          </p>
          <pre className="p-3.5 rounded-[8px] bg-[#0f172a] text-[#e2e8f0] font-mono text-[12px] overflow-x-auto m-0 leading-[1.5]">
            {SIGNATURE_SNIPPET}
          </pre>
        </section>
      </div>

      {/* Add / Edit Modal */}
      {formOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !addMutation.isPending && !updateMutation.isPending) {
              setFormOpen(false)
            }
          }}
        >
          <div
            className="action-dialog w-[min(560px,_95vw)] relative"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              onClick={() => setFormOpen(false)}
            >
              <X size={18} />
            </button>
            <div className="eyebrow">WEBHOOK ENDPOINT</div>
            <h2 className="mt-1 mb-3">{editTarget ? 'Edit webhook' : 'Add webhook'}</h2>

            {formError && (
              <div
                className="mb-3 p-3 rounded-[8px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#b91c1c] dark:text-[#fca5a5] text-[13px] flex items-center gap-2"
                role="alert"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-[13px]">
                <span className="font-medium text-[#0f172a] dark:text-[#f8fafc]">
                  Endpoint URL (HTTPS required) *
                </span>
                <input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://hooks.example.com/nanomailer"
                  className="px-3 py-2 rounded-[8px] border border-solid border-[#e2e8f0] dark:border-[#475569] bg-[#ffffff] dark:bg-[#0f172a] text-[#0f172a] dark:text-[#f8fafc] font-mono text-[13px]"
                />
              </label>

              <div>
                <span className="block text-[13px] font-medium text-[#0f172a] dark:text-[#f8fafc] mb-2">
                  Subscribed events *
                </span>
                <div className="flex flex-col gap-2 max-h-[240px] overflow-y-auto pr-1">
                  {WEBHOOK_EVENT_TYPES.map((item) => (
                    <label
                      key={item.event}
                      className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEvents.includes(item.event)}
                        onChange={() => toggleEvent(item.event)}
                        className="w-4 h-4 mt-0.5 accent-[#1374f8] cursor-pointer"
                      />
                      <span className="text-[12.5px]">
                        <strong className="font-mono text-[#0f172a] dark:text-[#f8fafc] block">
                          {item.event}
                        </strong>
                        <small className="text-[#64748b] dark:text-[#94a3b8]">
                          {item.description}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={addMutation.isPending || updateMutation.isPending}
                >
                  {addMutation.isPending || updateMutation.isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Saving…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} /> {editTarget ? 'Save changes' : 'Add webhook'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
          <div
            className="action-dialog action-dialog-sm max-w-[440px]"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              onClick={() => setDeleteTarget(null)}
            >
              <X size={18} />
            </button>
            <div className="eyebrow text-[#dc2626]">DELETE WEBHOOK</div>
            <h2 className="mt-1 mb-2">Remove this webhook?</h2>
            <p className="text-[13.5px] text-[#64748b] dark:text-[#94a3b8] mb-4">
              Events will stop being sent to <code className="break-all">{deleteTarget.url}</code>.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="button button-secondary"
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger"
                disabled={deleteMutation.isPending}
                onClick={handleConfirmDelete}
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete webhook'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
