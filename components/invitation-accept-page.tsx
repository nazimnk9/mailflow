'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  LogIn,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from '@/components/solar-icons'
import { BrandMark } from '@/components/brand-mark'
import { ThemeToggle } from '@/components/theme-toggle'
import { StatusBadge } from '@/components/status-badge'
import { formatApiErrorMessage } from '@/lib/api-client'
import { authToken } from '@/lib/auth-token'
import { useLogoutMutation, useProfileQuery } from '@/lib/hooks/use-auth-mutations'
import {
  useAcceptInvitationMutation,
  useWorkspacesQuery,
} from '@/lib/hooks/use-workspaces-query'

export function InvitationAcceptPage({
  invitationId,
  initialAuthenticated,
}: {
  invitationId: string
  initialAuthenticated: boolean
}) {
  const queryClient = useQueryClient()
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated)
  const [accepted, setAccepted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    setIsAuthenticated(initialAuthenticated || authToken.isAuthenticated())
  }, [initialAuthenticated])

  const { data: profileRes } = useProfileQuery()
  const profile = isAuthenticated ? profileRes?.data : undefined
  const currentEmail = profile?.email || (isAuthenticated ? authToken.getUserEmail() : null) || ''

  const {
    data: workspacesRes,
    isLoading: workspacesLoading,
    isFetching: workspacesFetching,
    refetch: refetchWorkspaces,
  } = useWorkspacesQuery(isAuthenticated)

  const workspaces = useMemo(
    () => workspacesRes?.data?.workspaces ?? [],
    [workspacesRes?.data?.workspaces]
  )
  const invitations = useMemo(
    () => workspacesRes?.data?.invitations ?? [],
    [workspacesRes?.data?.invitations]
  )

  const matchingInvitation = useMemo(
    () => invitations.find((inv) => inv.id === invitationId) ?? null,
    [invitations, invitationId]
  )

  const acceptInvitationMutation = useAcceptInvitationMutation()
  const logoutMutation = useLogoutMutation()

  const nextPath = `/invitations/${encodeURIComponent(invitationId)}`
  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`
  const signupHref = `/signup?next=${encodeURIComponent(nextPath)}`

  const handleAccept = async () => {
    setErrorMsg(null)
    try {
      await acceptInvitationMutation.mutateAsync(invitationId)
      if (matchingInvitation?.workspace_id) {
        authToken.setWorkspaceId(matchingInvitation.workspace_id)
      }
      await refetchWorkspaces()
      await queryClient.invalidateQueries()
      setAccepted(true)
      window.setTimeout(() => {
        window.location.replace('/app/overview')
      }, 900)
    } catch (err: any) {
      setErrorMsg(
        formatApiErrorMessage(
          err,
          'Could not accept this invitation. It may be expired, revoked, or meant for another email address.'
        )
      )
    }
  }

  const handleSwitchAccount = async () => {
    try {
      await logoutMutation.mutateAsync()
    } catch {
      authToken.clearClientState()
      authToken.clearUserEmail()
    }
    window.location.replace(loginHref)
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
          {isAuthenticated ? (
            <button
              type="button"
              className="button button-secondary"
              disabled={logoutMutation.isPending}
              onClick={handleSwitchAccount}
            >
              <LogOut size={15} />
              <span>{logoutMutation.isPending ? 'Signing out…' : 'Switch account'}</span>
            </button>
          ) : (
            <Link href={loginHref} className="button button-secondary">
              <LogIn size={15} />
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </header>

      <main
        style={{
          maxWidth: '520px',
          width: '100%',
          margin: '36px auto',
        }}
      >
        <div className="dashboard-panel" style={{ padding: '28px 30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '11px',
                backgroundColor: accepted ? '#10b981' : '#1374f8',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              {accepted ? <CheckCircle2 size={22} /> : <MailCheck size={22} />}
            </div>
            <div>
              <div className="page-eyebrow" style={{ marginBottom: '2px' }}>
                WORKSPACE INVITATION
              </div>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 750, color: '#0f172a' }}>
                {accepted
                  ? 'Invitation accepted!'
                  : matchingInvitation
                  ? `Join ${matchingInvitation.name}`
                  : 'Accept workspace invitation'}
              </h1>
            </div>
          </div>

          {!isAuthenticated ? (
            <>
              <p style={{ margin: '0 0 20px', fontSize: '14px', lineHeight: 1.65, color: '#64748b' }}>
                You’ve been invited to collaborate in a NanoMailer workspace. Sign in with the
                invited email address or create a new account to accept and enter the workspace.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Link
                  href={loginHref}
                  className="button button-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <LogIn size={15} />
                  <span>Sign in to accept invitation</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href={signupHref}
                  className="button button-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <UserPlus size={15} />
                  <span>Create account to accept</span>
                </Link>
              </div>
            </>
          ) : accepted ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: '#64748b' }}>
                You now have access to{' '}
                <strong>{matchingInvitation?.name || 'the workspace'}</strong>. Redirecting you to
                the dashboard…
              </p>
              <Link
                href="/app/overview"
                className="button button-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <span>Open Dashboard</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              <p style={{ margin: '0 0 18px', fontSize: '14px', lineHeight: 1.65, color: '#64748b' }}>
                {currentEmail ? (
                  <>
                    Signed in as <strong>{currentEmail}</strong>.{' '}
                  </>
                ) : null}
                Confirm below to accept this workspace invitation.
              </p>

              {workspacesLoading && !workspacesRes ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '14px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#f8fafc',
                    marginBottom: '18px',
                    fontSize: '13.5px',
                    color: '#64748b',
                  }}
                >
                  <Loader2 size={16} className="animate-spin" />
                  <span>Checking invitation details…</span>
                </div>
              ) : matchingInvitation ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '14px 16px',
                    borderRadius: '10px',
                    border: '1px solid #bfdbfe',
                    backgroundColor: '#eff6ff',
                    marginBottom: '18px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '9px',
                        backgroundColor: '#1374f8',
                        color: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Building2 size={18} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <b style={{ display: 'block', fontSize: '14px', color: '#0f172a' }}>
                        {matchingInvitation.name}
                      </b>
                      <small style={{ color: '#475569', fontSize: '12.5px' }}>
                        Expires {new Date(matchingInvitation.expires_at).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                  <StatusBadge status={matchingInvitation.access.toUpperCase()} />
                </div>
              ) : null}

              {errorMsg && (
                <div className="transactional-error-banner" style={{ marginBottom: '16px' }} role="alert">
                  <AlertCircle size={17} />
                  <div className="error-body">
                    <strong>Unable to accept invitation:</strong>
                    <p>{errorMsg}</p>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="button button-primary"
                  style={{ flex: 1 }}
                  disabled={acceptInvitationMutation.isPending}
                  onClick={handleAccept}
                >
                  {acceptInvitationMutation.isPending ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Accepting…</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={15} />
                      <span>Accept &amp; join workspace</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={workspacesFetching}
                  onClick={() => refetchWorkspaces()}
                  title="Refresh invitation status"
                >
                  <RefreshCw size={14} className={workspacesFetching ? 'animate-spin' : ''} />
                </button>
              </div>

              {workspaces.length > 0 && (
                <div style={{ marginTop: '14px', textAlign: 'center' }}>
                  <Link
                    href="/app/overview"
                    style={{ fontSize: '13px', color: '#2563eb', fontWeight: 600 }}
                  >
                    Go back to Dashboard →
                  </Link>
                </div>
              )}
            </>
          )}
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
          <ShieldCheck size={14} /> Secure workspace invitation
        </span>
      </footer>
    </div>
  )
}
