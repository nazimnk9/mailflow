'use client'

import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { formatApiErrorMessage } from '@/lib/api-client'
import { workspacesApi } from '@/lib/api/workspaces'
import { authToken } from '@/lib/auth-token'
import {
  WORKSPACE_QUERY_KEYS,
  useCreateWorkspaceMutation,
} from '@/lib/hooks/use-workspaces-query'

const MAX_IMG_BYTES = 2 * 1024 * 1024
const ALLOWED_IMG_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

export function CreateWorkspaceModal({
  isOpen,
  onClose,
  onCreated,
}: {
  isOpen: boolean
  onClose: () => void
  onCreated: (workspaceId: string, workspaceName: string) => void
}) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteAccess, setInviteAccess] = useState<'read' | 'write'>('read')
  const [pendingInvites, setPendingInvites] = useState<
    { email: string; access: 'read' | 'write' }[]
  >([])
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createWorkspaceMutation = useCreateWorkspaceMutation()

  if (!isOpen) return null

  const resetAndClose = () => {
    if (isSubmitting) return
    setName('')
    setLogoFile(null)
    if (logoPreview) URL.revokeObjectURL(logoPreview)
    setLogoPreview(null)
    setInviteEmail('')
    setInviteAccess('read')
    setPendingInvites([])
    setErrorMsg(null)
    onClose()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setErrorMsg(null)
    if (!ALLOWED_IMG_TYPES.includes(file.type)) {
      setErrorMsg('Upload a PNG, JPG, GIF, or WebP image for the workspace logo.')
      return
    }
    if (file.size > MAX_IMG_BYTES) {
      setErrorMsg('Workspace logo must be 2 MB or smaller.')
      return
    }
    if (logoPreview) URL.revokeObjectURL(logoPreview)
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const handleAddInvite = () => {
    const clean = inviteEmail.trim().toLowerCase()
    if (!clean || !clean.includes('@')) {
      setErrorMsg('Enter a valid email address before adding an invite.')
      return
    }
    if (pendingInvites.some((i) => i.email === clean)) {
      setErrorMsg('That email is already in the invite list.')
      return
    }
    setErrorMsg(null)
    setPendingInvites((prev) => [...prev, { email: clean, access: inviteAccess }])
    setInviteEmail('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    const trimmedName = name.trim()
    if (trimmedName.length < 2) {
      setErrorMsg('Please enter a workspace name (at least 2 characters).')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await createWorkspaceMutation.mutateAsync({ name: trimmedName })
      const created = res?.data
      const newId = created?.id

      if (newId) {
        authToken.setWorkspaceId(newId)

        if (logoFile) {
          await workspacesApi.uploadImage(logoFile, newId).catch(() => {})
        }

        const invitesToSend = [...pendingInvites]
        const typedEmail = inviteEmail.trim().toLowerCase()
        if (typedEmail && typedEmail.includes('@') && !invitesToSend.some((i) => i.email === typedEmail)) {
          invitesToSend.push({ email: typedEmail, access: inviteAccess })
        }

        if (invitesToSend.length > 0) {
          await Promise.allSettled(
            invitesToSend.map((inv) => workspacesApi.inviteMember(inv, newId))
          )
        }
      }

      await queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
      await queryClient.invalidateQueries()

      const finalId = newId || authToken.getWorkspaceId() || ''
      setName('')
      setLogoFile(null)
      if (logoPreview) URL.revokeObjectURL(logoPreview)
      setLogoPreview(null)
      setInviteEmail('')
      setPendingInvites([])
      onCreated(finalId, created?.name || trimmedName)
    } catch (err: any) {
      const status = err?.status || err?.response?.status
      if (status === 404 || status === 405) {
        setErrorMsg(
          'Workspace creation endpoint (/api/v1/workspaces/create-workspace) returned 404 on the backend server. Please enable it on the backend to create additional workspaces.'
        )
      } else {
        setErrorMsg(formatApiErrorMessage(err, 'Failed to create workspace. Please try again.'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose()
      }}
    >
      <section
        className="action-dialog"
        style={{ maxWidth: '520px', width: '100%' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-workspace-title"
      >
        <div className="dialog-head">
          <div>
            <div className="page-eyebrow" style={{ marginBottom: '2px' }}>
              NEW WORKSPACE
            </div>
            <h2 id="create-workspace-title">Create a workspace</h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={resetAndClose}
          >
            <X size={18} />
          </button>
        </div>

        <p className="dialog-copy" style={{ marginBottom: '16px' }}>
          Set up a dedicated workspace with its own domains, contacts, campaigns, API keys, and
          team members.
        </p>

        {errorMsg && (
          <div className="transactional-error-banner" style={{ marginBottom: '16px' }} role="alert">
            <AlertCircle size={17} />
            <div className="error-body">
              <strong>Could not create workspace:</strong>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Workspace Logo Upload */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '12px 14px',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              backgroundColor: '#f8fafc',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  backgroundColor: '#1374f8',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '18px',
                  fontWeight: 750,
                  flexShrink: 0,
                }}
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Workspace logo preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  (name.trim() || 'W').slice(0, 1).toUpperCase()
                )}
              </div>
              <div>
                <b style={{ display: 'block', fontSize: '13.5px', color: '#0f172a' }}>
                  Workspace logo (optional)
                </b>
                <small style={{ color: '#64748b', fontSize: '12px' }}>
                  PNG, JPG, GIF or WebP up to 2 MB
                </small>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="button button-secondary"
                style={{ minHeight: '32px', padding: '0 10px', fontSize: '12.5px' }}
                disabled={isSubmitting}
                onClick={() => fileInputRef.current?.click()}
              >
                {logoPreview ? <Camera size={13} /> : <Upload size={13} />}
                <span>{logoPreview ? 'Change' : 'Upload'}</span>
              </button>
              {logoPreview && (
                <button
                  type="button"
                  className="button button-secondary"
                  style={{ minHeight: '32px', padding: '0 8px' }}
                  disabled={isSubmitting}
                  onClick={() => {
                    if (logoPreview) URL.revokeObjectURL(logoPreview)
                    setLogoFile(null)
                    setLogoPreview(null)
                  }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Workspace Name */}
          <label className="ws-field">
            <span className="ws-field-label">Workspace name *</span>
            <div className="ws-input-box">
              <Building2 size={15} className="ws-field-icon" />
              <input
                type="text"
                autoFocus
                placeholder="e.g. Acme Marketing Team"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>
          </label>

          {/* Optional Initial Team Invites */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="ws-field-label">Invite team members (optional)</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <div className="ws-input-box" style={{ flex: '1 1 200px' }}>
                <Mail size={15} className="ws-field-icon" />
                <input
                  type="email"
                  placeholder="colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  disabled={isSubmitting}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && inviteEmail.trim()) {
                      e.preventDefault()
                      handleAddInvite()
                    }
                  }}
                />
              </div>
              <div className="ws-select-box" style={{ width: '132px' }}>
                <select
                  aria-label="Invite access role"
                  value={inviteAccess}
                  onChange={(e) => setInviteAccess(e.target.value as 'read' | 'write')}
                  disabled={isSubmitting}
                >
                  <option value="read">Read</option>
                  <option value="write">Write</option>
                </select>
                <ChevronDown size={14} className="ws-select-chevron" />
              </div>
              <button
                type="button"
                className="button button-secondary"
                style={{ minHeight: '40px', padding: '0 12px' }}
                disabled={isSubmitting || !inviteEmail.trim()}
                onClick={handleAddInvite}
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>

            {pendingInvites.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                {pendingInvites.map((inv) => (
                  <span
                    key={inv.email}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      backgroundColor: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      fontSize: '12px',
                      color: '#1e40af',
                      fontWeight: 600,
                    }}
                  >
                    <span>
                      {inv.email} ({inv.access})
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${inv.email}`}
                      style={{
                        border: 0,
                        background: 'transparent',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                        padding: 0,
                      }}
                      onClick={() =>
                        setPendingInvites((prev) => prev.filter((p) => p.email !== inv.email))
                      }
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="dialog-actions" style={{ marginTop: '4px' }}>
            <button
              type="button"
              className="button button-secondary"
              disabled={isSubmitting}
              onClick={resetAndClose}
            >
              Cancel
            </button>
            <button type="submit" className="button button-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Creating workspace…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>Create workspace</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
