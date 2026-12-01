'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  Building2,
  Camera,
  Check,
  ChevronDown,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Shield,
  Trash2,
  Upload,
  UserMinus,
  Users,
  X,
} from '@/components/solar-icons'
import { StatusBadge } from '@/components/status-badge'
import { Skeleton, TableSkeleton } from '@/components/skeleton-loader'
import { formatApiErrorMessage } from '@/lib/api-client'
import { authToken } from '@/lib/auth-token'
import {
  useAcceptInvitationMutation,
  useDeleteWorkspaceImageMutation,
  useDeleteWorkspaceMutation,
  useInviteMemberMutation,
  useLeaveWorkspaceMutation,
  useRemoveMemberMutation,
  useRevokeInvitationMutation,
  useUpdateMemberPermissionsMutation,
  useUpdateWorkspaceMutation,
  useUploadWorkspaceImageMutation,
  useWorkspaceMembersQuery,
  useWorkspacesQuery,
} from '@/lib/hooks/use-workspaces-query'

const MAX_IMG_BYTES = 2 * 1024 * 1024
const ALLOWED_IMG_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

export function WorkspaceSettingsPanel({ onAction }: { onAction: (msg: string) => void }) {
  const queryClient = useQueryClient()
  const imageInputRef = useRef<HTMLInputElement>(null)

  const { data: workspacesRes, isLoading: wsLoading, refetch: refetchWorkspaces } = useWorkspacesQuery()
  const workspaces = useMemo(
    () => workspacesRes?.data?.workspaces ?? [],
    [workspacesRes?.data?.workspaces]
  )
  const receivedInvitations = useMemo(
    () => workspacesRes?.data?.invitations ?? [],
    [workspacesRes?.data?.invitations]
  )

  const [selectedWsId, setSelectedWsId] = useState<string>(() => authToken.getWorkspaceId() || '')

  useEffect(() => {
    const syncWorkspace = () => {
      const nextId = authToken.getWorkspaceId() || ''
      setSelectedWsId((prev) => {
        if (prev !== nextId) {
          setIsEditingName(false)
          setIsInvitingMember(false)
          setPanelError(null)
        }
        return nextId
      })
    }

    window.addEventListener('nanomailer-workspace-changed', syncWorkspace)
    window.addEventListener('storage', syncWorkspace)
    return () => {
      window.removeEventListener('nanomailer-workspace-changed', syncWorkspace)
      window.removeEventListener('storage', syncWorkspace)
    }
  }, [])

  useEffect(() => {
    if (workspaces.length === 0) return
    const stored = authToken.getWorkspaceId()
    const match = workspaces.find((w) => w.id === (stored || selectedWsId))
    const resolved = match ? match.id : workspaces[0].id
    if (resolved !== selectedWsId) {
      setSelectedWsId(resolved)
    }
    if (resolved && resolved !== stored) {
      authToken.setWorkspaceId(resolved)
    }
  }, [workspaces, selectedWsId])

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === selectedWsId) ?? workspaces[0] ?? null,
    [workspaces, selectedWsId]
  )

  const canManage = activeWorkspace ? activeWorkspace.access !== 'read' : false

  const {
    data: membersRes,
    isLoading: membersLoading,
    isFetching: membersFetching,
    refetch: refetchMembers,
  } = useWorkspaceMembersQuery(activeWorkspace?.id)

  const members = membersRes?.data?.members ?? []
  const sentInvitations = membersRes?.data?.invitations ?? []

  // Form states
  const [wsName, setWsName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteAccess, setInviteAccess] = useState<'read' | 'write'>('read')
  const [panelError, setPanelError] = useState<string | null>(null)
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [updatingMemberId, setUpdatingMemberId] = useState<string | null>(null)
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null)
  const [revokingId, setRevokingId] = useState<string | null>(null)
  const [isEditingName, setIsEditingName] = useState(false)
  const [isInvitingMember, setIsInvitingMember] = useState(false)

  useEffect(() => {
    if (activeWorkspace) {
      setWsName(activeWorkspace.name || '')
    }
  }, [activeWorkspace])

  const updateWorkspaceMutation = useUpdateWorkspaceMutation(activeWorkspace?.id)
  const uploadImageMutation = useUploadWorkspaceImageMutation(activeWorkspace?.id)
  const deleteImageMutation = useDeleteWorkspaceImageMutation(activeWorkspace?.id)
  const inviteMemberMutation = useInviteMemberMutation(activeWorkspace?.id)
  const updateMemberMutation = useUpdateMemberPermissionsMutation(activeWorkspace?.id)
  const removeMemberMutation = useRemoveMemberMutation(activeWorkspace?.id)
  const acceptInvitationMutation = useAcceptInvitationMutation()
  const revokeInvitationMutation = useRevokeInvitationMutation(activeWorkspace?.id)
  const leaveWorkspaceMutation = useLeaveWorkspaceMutation()
  const deleteWorkspaceMutation = useDeleteWorkspaceMutation()

  const handleRenameWorkspace = async (e: React.FormEvent) => {
    e.preventDefault()
    setPanelError(null)
    if (!activeWorkspace) return
    const trimmed = wsName.trim()
    if (!trimmed) {
      setPanelError('Workspace name cannot be empty.')
      return
    }
    try {
      const res = await updateWorkspaceMutation.mutateAsync({ name: trimmed })
      setIsEditingName(false)
      onAction(res?.message || 'Workspace name updated.')
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to update workspace name.'))
    }
  }

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPanelError(null)
    if (!ALLOWED_IMG_TYPES.includes(file.type)) {
      setPanelError('Upload a PNG, JPG, GIF, or WebP image.')
      return
    }
    if (file.size > MAX_IMG_BYTES) {
      setPanelError('Workspace image must be 2 MB or smaller.')
      return
    }
    try {
      const res = await uploadImageMutation.mutateAsync(file)
      onAction(res?.message || 'Workspace image updated.')
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to upload workspace image.'))
    }
  }

  const handleDeleteImage = async () => {
    setPanelError(null)
    try {
      const res = await deleteImageMutation.mutateAsync()
      onAction(res?.message || 'Workspace image removed.')
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to remove workspace image.'))
    }
  }

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault()
    setPanelError(null)
    const email = inviteEmail.trim()
    if (!email || !email.includes('@')) {
      setPanelError('Please enter a valid member email address.')
      return
    }
    try {
      const res = await inviteMemberMutation.mutateAsync({ email, access: inviteAccess })
      setInviteEmail('')
      setIsInvitingMember(false)
      onAction(res?.message || `Invitation sent to ${email}.`)
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to send invitation.'))
    }
  }

  const handleUpdateAccess = async (memberId: string, nextAccess: 'read' | 'write') => {
    setPanelError(null)
    setUpdatingMemberId(memberId)
    try {
      const res = await updateMemberMutation.mutateAsync({
        memberId,
        payload: { access: nextAccess },
      })
      onAction(res?.message || 'Member permissions updated.')
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to update member permissions.'))
    } finally {
      setUpdatingMemberId(null)
    }
  }

  const handleRemoveMember = async (memberId: string, email: string) => {
    setPanelError(null)
    setRemovingMemberId(memberId)
    try {
      const res = await removeMemberMutation.mutateAsync(memberId)
      onAction(res?.message || `${email} removed from workspace.`)
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to remove member.'))
    } finally {
      setRemovingMemberId(null)
    }
  }

  const handleRevokeInvitation = async (invitationId: string) => {
    setPanelError(null)
    setRevokingId(invitationId)
    try {
      const res = await revokeInvitationMutation.mutateAsync(invitationId)
      onAction(res?.message || 'Invitation revoked.')
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to revoke invitation.'))
    } finally {
      setRevokingId(null)
    }
  }

  const handleAcceptInvitation = async (invitationId: string) => {
    setPanelError(null)
    try {
      const res = await acceptInvitationMutation.mutateAsync(invitationId)
      await refetchWorkspaces()
      await queryClient.invalidateQueries()
      onAction(res?.message || 'Invitation accepted.')
    } catch (err: any) {
      setPanelError(formatApiErrorMessage(err, 'Failed to accept invitation.'))
    }
  }

  const handleLeaveWorkspace = async () => {
    if (!activeWorkspace) return
    setPanelError(null)
    try {
      const res = await leaveWorkspaceMutation.mutateAsync(activeWorkspace.id)
      setConfirmLeaveOpen(false)
      authToken.clearWorkspaceId()
      await queryClient.invalidateQueries()
      onAction(res?.message || 'You left the workspace.')
    } catch (err: any) {
      setConfirmLeaveOpen(false)
      setPanelError(formatApiErrorMessage(err, 'Failed to leave workspace.'))
    }
  }

  const handleDeleteWorkspace = async () => {
    if (!activeWorkspace) return
    setDeleteError(null)
    try {
      const res = await deleteWorkspaceMutation.mutateAsync(activeWorkspace.id)
      setConfirmDeleteOpen(false)
      await refetchWorkspaces()
      await queryClient.invalidateQueries()
      onAction(res?.message || 'Workspace deleted.')
    } catch (err: any) {
      setDeleteError(
        formatApiErrorMessage(
          err,
          'Could not delete workspace. Make sure this is not your only workspace and no campaign is currently sending.'
        )
      )
    }
  }

  if (wsLoading && !activeWorkspace) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="skeleton-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Skeleton width={42} height={42} borderRadius={10} />
            <div style={{ flex: 1 }}>
              <Skeleton width="35%" height={16} borderRadius={5} />
              <Skeleton width="55%" height={12} borderRadius={4} style={{ marginTop: 8 }} />
            </div>
          </div>
        </div>
        <TableSkeleton rows={4} columns={4} />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {panelError && (
        <div className="transactional-error-banner" role="alert">
          <AlertCircle size={17} />
          <div className="error-body">
            <strong>Action failed:</strong>
            <p>{panelError}</p>
          </div>
          <button
            type="button"
            className="button button-secondary button-sm"
            onClick={() => setPanelError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {!canManage && activeWorkspace && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            borderRadius: '10px',
            border: '1px solid #fde68a',
            backgroundColor: '#fffbeb',
            color: '#92400e',
            fontSize: '13.5px',
          }}
        >
          <Shield size={16} />
          <span>
            You have <strong>read-only</strong> access to this workspace. Editing workspace details
            and managing members requires write or owner permissions.
          </span>
        </div>
      )}

      {/* Workspace Identity & Image */}
      {activeWorkspace && (
        <div
          style={{
            padding: '18px',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            backgroundColor: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  backgroundColor: '#1374f8',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '20px',
                  fontWeight: 750,
                  flexShrink: 0,
                }}
              >
                {activeWorkspace.image_url ? (
                  <img
                    src={activeWorkspace.image_url}
                    alt={activeWorkspace.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  (activeWorkspace.name || 'W').slice(0, 1).toUpperCase()
                )}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <b style={{ fontSize: '15px', color: '#0f172a' }}>{activeWorkspace.name}</b>
                  {canManage && !isEditingName && (
                    <button
                      type="button"
                      className="button button-secondary"
                      style={{
                        minHeight: '26px',
                        height: '26px',
                        width: '26px',
                        padding: 0,
                        borderRadius: '6px',
                      }}
                      title="Edit workspace name"
                      aria-label="Edit workspace name"
                      onClick={() => {
                        setWsName(activeWorkspace.name || '')
                        setIsEditingName(true)
                      }}
                    >
                      <Pencil size={13} />
                    </button>
                  )}
                  <StatusBadge status={activeWorkspace.access.toUpperCase()} />
                </div>
                <small style={{ color: '#64748b', fontSize: '12.5px' }}>
                  PNG, JPG, GIF or WebP up to 2 MB.
                </small>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={handleUploadImage}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="button button-secondary"
                disabled={!canManage || uploadImageMutation.isPending}
                onClick={() => imageInputRef.current?.click()}
              >
                {uploadImageMutation.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : activeWorkspace.image_url ? (
                  <Camera size={14} />
                ) : (
                  <Upload size={14} />
                )}
                <span>{activeWorkspace.image_url ? 'Change logo' : 'Upload logo'}</span>
              </button>
              {activeWorkspace.image_url && (
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={!canManage || deleteImageMutation.isPending}
                  onClick={handleDeleteImage}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              )}
              {activeWorkspace.access !== 'owner' ? (
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setConfirmLeaveOpen(true)}
                >
                  <LogOut size={14} />
                  <span>Leave</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="button button-secondary"
                  style={{ color: '#dc2626' }}
                  title={
                    workspaces.length <= 1
                      ? "You can't delete your only workspace"
                      : 'Delete this workspace'
                  }
                  onClick={() => {
                    setDeleteError(null)
                    setConfirmDeleteOpen(true)
                  }}
                >
                  <Trash2 size={14} />
                  <span>Delete workspace</span>
                </button>
              )}
            </div>
          </div>

          {isEditingName && (
            <form
              onSubmit={handleRenameWorkspace}
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '10px',
                flexWrap: 'wrap',
                paddingTop: '12px',
                borderTop: '1px solid #e2e8f0',
              }}
            >
              <label className="ws-field" style={{ flex: 1, minWidth: '220px' }}>
                <span className="ws-field-label">Workspace name</span>
                <div className="ws-input-box">
                  <Building2 size={15} className="ws-field-icon" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Enter workspace name"
                    value={wsName}
                    onChange={(e) => setWsName(e.target.value)}
                    disabled={!canManage || updateWorkspaceMutation.isPending}
                  />
                </div>
              </label>
              <button
                type="submit"
                className="button button-primary"
                disabled={!canManage || updateWorkspaceMutation.isPending}
              >
                {updateWorkspaceMutation.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Check size={14} />
                )}
                <span>Save name</span>
              </button>
              <button
                type="button"
                className="button button-secondary"
                disabled={updateWorkspaceMutation.isPending}
                onClick={() => {
                  setWsName(activeWorkspace.name || '')
                  setIsEditingName(false)
                }}
              >
                <X size={14} />
                <span>Cancel</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Pending Received Invitations */}
      {receivedInvitations.length > 0 && (
        <div
          style={{
            padding: '16px',
            border: '1px solid #bfdbfe',
            borderRadius: '12px',
            backgroundColor: '#eff6ff',
          }}
        >
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e40af', marginBottom: '10px' }}>
            Invitations for you ({receivedInvitations.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {receivedInvitations.map((inv) => (
              <div
                key={inv.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '10px 12px',
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  border: '1px solid #dbeafe',
                }}
              >
                <div>
                  <b style={{ fontSize: '13.5px', color: '#0f172a' }}>{inv.name}</b>
                  <small style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>
                    Role: {inv.access} · Expires {new Date(inv.expires_at).toLocaleDateString()}
                  </small>
                </div>
                <button
                  type="button"
                  className="button button-primary"
                  disabled={acceptInvitationMutation.isPending}
                  onClick={() => handleAcceptInvitation(inv.id)}
                >
                  <MailCheck size={14} />
                  <span>Accept</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Members List */}
      <div
        style={{
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          backgroundColor: '#ffffff',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            padding: '14px 16px',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={16} />
            <b style={{ fontSize: '14px', color: '#0f172a' }}>
              Workspace Members ({members.length})
            </b>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="button button-secondary"
              style={{ minHeight: '32px', padding: '0 10px', fontSize: '12.5px' }}
              disabled={membersFetching}
              onClick={() => refetchMembers()}
            >
              <RefreshCw size={13} className={membersFetching ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            {canManage && (
              <button
                type="button"
                className="button button-primary"
                style={{ minHeight: '32px', padding: '0 12px', fontSize: '12.5px' }}
                onClick={() => setIsInvitingMember((prev) => !prev)}
              >
                {isInvitingMember ? <X size={13} /> : <Plus size={13} />}
                <span>{isInvitingMember ? 'Close' : 'Invite member'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Toggleable Invite Member Form */}
        {isInvitingMember && canManage && (
          <form
            onSubmit={handleInviteMember}
            style={{
              padding: '14px 16px',
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
              display: 'flex',
              alignItems: 'flex-end',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <label className="ws-field" style={{ flex: '1 1 230px' }}>
              <span className="ws-field-label">Member email</span>
              <div className="ws-input-box">
                <Mail size={15} className="ws-field-icon" />
                <input
                  type="email"
                  autoFocus
                  placeholder="colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  disabled={inviteMemberMutation.isPending}
                  required
                />
              </div>
            </label>
            <label className="ws-field" style={{ width: '165px' }}>
              <span className="ws-field-label">Access role</span>
              <div className="ws-select-box">
                <select
                  value={inviteAccess}
                  onChange={(e) => setInviteAccess(e.target.value as 'read' | 'write')}
                  disabled={inviteMemberMutation.isPending}
                >
                  <option value="read">Read access</option>
                  <option value="write">Write access</option>
                </select>
                <ChevronDown size={15} className="ws-select-chevron" />
              </div>
            </label>
            <button
              type="submit"
              className="button button-primary"
              disabled={inviteMemberMutation.isPending}
            >
              {inviteMemberMutation.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Send size={14} />
              )}
              <span>Send invitation</span>
            </button>
            <button
              type="button"
              className="button button-secondary"
              disabled={inviteMemberMutation.isPending}
              onClick={() => {
                setInviteEmail('')
                setIsInvitingMember(false)
              }}
            >
              <span>Cancel</span>
            </button>
          </form>
        )}

        {membersLoading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '13.5px' }}>
            Loading members…
          </div>
        ) : members.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '13.5px' }}>
            No members found.
          </div>
        ) : (
          <div>
            {members.map((member, idx) => (
              <div
                key={member.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                  padding: '12px 16px',
                  borderTop: idx > 0 ? '1px solid #f0f2f5' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <span className="user-avatar">
                    {(member.full_name || member.email || 'M').slice(0, 2).toUpperCase()}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <b style={{ display: 'block', fontSize: '13.5px', color: '#0f172a' }}>
                      {member.full_name || member.email}
                    </b>
                    <small style={{ color: '#64748b', fontSize: '12.5px' }}>{member.email}</small>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {member.access === 'owner' ? (
                    <StatusBadge status="Owner" />
                  ) : (
                    <>
                      <div
                        className={`ws-select-box ws-select-compact ${
                          !canManage || updatingMemberId === member.id ? 'is-disabled' : ''
                        }`}
                      >
                        <select
                          aria-label={`Permissions for ${member.email}`}
                          value={member.access}
                          disabled={!canManage || updatingMemberId === member.id}
                          onChange={(e) =>
                            handleUpdateAccess(member.id, e.target.value as 'read' | 'write')
                          }
                        >
                          <option value="read">Read</option>
                          <option value="write">Write</option>
                        </select>
                        <ChevronDown size={14} className="ws-select-chevron" />
                      </div>
                      {canManage && (
                        <button
                          type="button"
                          className="button button-secondary"
                          style={{ minHeight: '32px', padding: '0 10px', color: '#dc2626' }}
                          title="Remove member"
                          disabled={removeMemberMutation.isPending}
                          onClick={() => handleRemoveMember(member.id, member.email)}
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sent Invitations */}
      {sentInvitations.length > 0 && (
        <div
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            backgroundColor: '#ffffff',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0' }}>
            <b style={{ fontSize: '14px', color: '#0f172a' }}>
              Pending Sent Invitations ({sentInvitations.length})
            </b>
          </div>
          {sentInvitations.map((inv, idx) => (
            <div
              key={inv.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '11px 16px',
                borderTop: idx > 0 ? '1px solid #f0f2f5' : 'none',
              }}
            >
              <div>
                <b style={{ fontSize: '13.5px', color: '#0f172a' }}>{inv.email}</b>
                <small style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>
                  Role: {inv.access} · Expires {new Date(inv.expires_at).toLocaleDateString()}
                </small>
              </div>
              {canManage && (
                <button
                  type="button"
                  className="button button-secondary"
                  style={{ minHeight: '32px', padding: '0 10px', color: '#dc2626' }}
                  disabled={revokeInvitationMutation.isPending}
                  onClick={() => handleRevokeInvitation(inv.id)}
                >
                  <X size={13} />
                  <span>Revoke</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Leave Workspace Confirmation Modal */}
      {confirmLeaveOpen && activeWorkspace && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !leaveWorkspaceMutation.isPending) {
              setConfirmLeaveOpen(false)
            }
          }}
        >
          <section className="action-dialog action-dialog-sm" role="dialog" aria-modal="true">
            <div className="dialog-head">
              <h2>Leave workspace</h2>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close"
                disabled={leaveWorkspaceMutation.isPending}
                onClick={() => setConfirmLeaveOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="dialog-copy">
              Are you sure you want to leave <strong>{activeWorkspace.name}</strong>? You will lose
              access unless you are invited back.
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="button button-secondary"
                disabled={leaveWorkspaceMutation.isPending}
                onClick={() => setConfirmLeaveOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger"
                disabled={leaveWorkspaceMutation.isPending}
                onClick={handleLeaveWorkspace}
              >
                {leaveWorkspaceMutation.isPending ? 'Leaving…' : 'Leave workspace'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Delete Workspace Confirmation Modal */}
      {confirmDeleteOpen && activeWorkspace && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteWorkspaceMutation.isPending) {
              setConfirmDeleteOpen(false)
            }
          }}
        >
          <section className="action-dialog action-dialog-sm" role="dialog" aria-modal="true">
            <div className="dialog-head">
              <h2>Delete workspace</h2>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close"
                disabled={deleteWorkspaceMutation.isPending}
                onClick={() => setConfirmDeleteOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="dialog-copy">
              Are you sure you want to permanently delete{' '}
              <strong>{activeWorkspace.name}</strong>? All workspace domains, contacts, campaigns,
              templates, and team memberships will be removed.
            </p>
            {deleteError && (
              <div className="transactional-error-banner" style={{ marginBottom: '14px' }} role="alert">
                <AlertCircle size={16} />
                <div className="error-body">
                  <p>{deleteError}</p>
                </div>
              </div>
            )}
            <div className="dialog-actions">
              <button
                type="button"
                className="button button-secondary"
                disabled={deleteWorkspaceMutation.isPending}
                onClick={() => setConfirmDeleteOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger"
                disabled={deleteWorkspaceMutation.isPending}
                onClick={handleDeleteWorkspace}
              >
                {deleteWorkspaceMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Deleting…</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    <span>Delete workspace</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
