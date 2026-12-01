'use client'

import { useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from '@/components/solar-icons'
import { BrandMark } from '@/components/brand-mark'
import { ThemeToggle } from '@/components/theme-toggle'
import { formatApiErrorMessage } from '@/lib/api-client'
import type { WorkspaceInvitation } from '@/lib/api/workspaces'
import {
  useAcceptInvitationMutation,
  useCreateWorkspaceMutation,
} from '@/lib/hooks/use-workspaces-query'

export function WorkspaceGate({
  invitations,
  userEmail,
  isRefetching,
  onRefresh,
  onWorkspaceReady,
  onSignOut,
}: {
  invitations: WorkspaceInvitation[]
  userEmail?: string
  isRefetching?: boolean
  onRefresh: () => void
  onWorkspaceReady: () => void
  onSignOut: () => void
}) {
  const [workspaceName, setWorkspaceName] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [acceptingId, setAcceptingId] = useState<string | null>(null)

  const createWorkspaceMutation = useCreateWorkspaceMutation()
  const acceptInvitationMutation = useAcceptInvitationMutation()

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    const trimmed = workspaceName.trim()
    if (trimmed.length < 2) {
      setErrorMsg('Please enter a workspace name (at least 2 characters).')
      return
    }
    try {
      await createWorkspaceMutation.mutateAsync({ name: trimmed })
      onWorkspaceReady()
    } catch (err: any) {
      const status = err?.status || err?.response?.status
      if (status === 404 || status === 405) {
        setErrorMsg(
          'Direct workspace creation is not enabled on this server yet. Please accept a pending workspace invitation above or click Refresh.'
        )
      } else {
        setErrorMsg(
          formatApiErrorMessage(
            err,
            'Could not create workspace right now. Please try again or accept an invitation.'
          )
        )
      }
    }
  }

  const handleAccept = async (invitationId: string) => {
    setErrorMsg(null)
    setAcceptingId(invitationId)
    try {
      await acceptInvitationMutation.mutateAsync(invitationId)
      onWorkspaceReady()
    } catch (err: any) {
      setErrorMsg(formatApiErrorMessage(err, 'Failed to accept workspace invitation.'))
    } finally {
      setAcceptingId(null)
    }
  }

  return (
    <div
      className="dashboard-layout"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          maxWidth: '960px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <BrandMark productLabel="Email Cloud" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ThemeToggle variant="icon" />
          <button type="button" className="button button-secondary" onClick={onSignOut}>
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main
        style={{
          maxWidth: '560px',
          width: '100%',
          margin: '32px auto',
        }}
      >
        <div className="dashboard-panel" style={{ padding: '28px 30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '11px',
                backgroundColor: '#1374f8',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Building2 size={21} />
            </div>
            <div>
              <div className="page-eyebrow" style={{ marginBottom: '2px' }}>
                WORKSPACE SETUP REQUIRED
              </div>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 750, color: '#0f172a' }}>
                Create or join a workspace
              </h1>
            </div>
          </div>

          <p style={{ margin: '0 0 20px', fontSize: '14px', lineHeight: 1.6, color: '#64748b' }}>
            {userEmail ? (
              <>
                Signed in as <strong>{userEmail}</strong>.{' '}
              </>
            ) : null}
            You need an active workspace before accessing the NanoMailer dashboard, domains, campaigns,
            and API keys.
          </p>

          {errorMsg && (
            <div className="transactional-error-banner" style={{ marginBottom: '16px' }} role="alert">
              <AlertCircle size={17} />
              <div className="error-body">
                <strong>Unable to proceed:</strong>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          {invitations.length > 0 && (
            <div style={{ marginBottom: '22px' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#64748b',
                  marginBottom: '10px',
                }}
              >
                Pending Invitations ({invitations.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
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
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 650, fontSize: '14px', color: '#0f172a' }}>
                        {inv.name}
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
                        Role: <strong style={{ textTransform: 'capitalize' }}>{inv.access}</strong> ·
                        Expires {new Date(inv.expires_at).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={acceptingId === inv.id}
                      onClick={() => handleAccept(inv.id)}
                    >
                      {acceptingId === inv.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <MailCheck size={14} />
                      )}
                      <span>Accept</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleCreateWorkspace} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <label className="form-field">
              Workspace name
              <input
                type="text"
                placeholder="e.g. Acme Marketing Cloud"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                disabled={createWorkspaceMutation.isPending}
                required
              />
            </label>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="submit"
                className="button button-primary"
                style={{ flex: 1 }}
                disabled={createWorkspaceMutation.isPending}
              >
                {createWorkspaceMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Creating workspace…
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} /> Create workspace &amp; continue <ArrowRight size={15} />
                  </>
                )}
              </button>
              <button
                type="button"
                className="button button-secondary"
                disabled={isRefetching}
                onClick={onRefresh}
                title="Re-check workspaces"
              >
                <RefreshCw size={14} className={isRefetching ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer
        style={{
          maxWidth: '960px',
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '13px',
          color: '#64748b',
        }}
      >
        <span>© 2026 NanoMailer</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={14} /> Workspace access protected
        </span>
      </footer>
    </div>
  )
}
