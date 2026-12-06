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
} from '@/components/solar-icons'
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
      setErrorMsg(formatApiErrorMessage(err, 'Failed to create workspace. Please try again.'))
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
        className="action-dialog max-w-[520px] w-full"
        
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-workspace-title"
      >
        <div className="dialog-head">
          <div>
            <div className="page-eyebrow mb-0.5" >
              NEW WORKSPACE
            </div>
            <h2 id="create-workspace-title">Create a workspace</h2>
          </div>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={resetAndClose}
          >
            <X size={18} />
          </button>
        </div>

        <p className="dialog-copy mb-4" >
          Set up a dedicated workspace with its own domains, contacts, campaigns, API keys, and
          team members.
        </p>

        {errorMsg && (
          <div className="transactional-error-banner mb-4"  role="alert">
            <AlertCircle size={17} />
            <div className="error-body">
              <strong>Could not create workspace:</strong>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Workspace Logo Upload */}
          <div
            className="flex items-center justify-between gap-3 py-3 px-3.5 border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a]"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-[46px] h-[46px] rounded-[10px] overflow-hidden bg-[#1374f8] text-[#ffffff] grid place-items-center text-[18px] font-[750] shrink-0"
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Workspace logo preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (name.trim() || 'W').slice(0, 1).toUpperCase()
                )}
              </div>
              <div>
                <b className="block text-[13.5px] text-[#0f172a] dark:text-[#f8fafc]">
                  Workspace logo (optional)
                </b>
                <small className="text-[#64748b] dark:text-[#94a3b8] text-[12px]">
                  PNG, JPG, GIF or WebP up to 2 MB
                </small>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                className="button button-secondary min-h-8 py-0 px-2.5 text-[12.5px]"
                
                disabled={isSubmitting}
                onClick={() => fileInputRef.current?.click()}
              >
                {logoPreview ? <Camera size={13} /> : <Upload size={13} />}
                <span>{logoPreview ? 'Change' : 'Upload'}</span>
              </button>
              {logoPreview && (
                <button
                  type="button"
                  className="button button-secondary min-h-8 py-0 px-2"
                  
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
          <div className="flex flex-col gap-2">
            <span className="ws-field-label">Invite team members (optional)</span>
            <div className="flex gap-2 flex-wrap">
              <div className="ws-input-box flex-[1_1_200px]" >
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
              <div className="ws-select-box w-[132px]" >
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
                className="button button-secondary min-h-10 py-0 px-3"
                
                disabled={isSubmitting || !inviteEmail.trim()}
                onClick={handleAddInvite}
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>

            {pendingInvites.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {pendingInvites.map((inv) => (
                  <span
                    key={inv.email}
                    className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)] text-[12px] text-[#1e40af] dark:text-[#93c5fd] font-semibold"
                  >
                    <span>
                      {inv.email} ({inv.access})
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${inv.email}`}
                      className="border-0 bg-transparent cursor-pointer grid place-items-center p-0"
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

          <div className="dialog-actions mt-1" >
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
