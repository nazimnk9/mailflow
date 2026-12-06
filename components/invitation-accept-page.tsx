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
      className="dashboard-layout min-h-[100vh] flex flex-col justify-between p-6"
      
    >
      <header
        className="flex items-center justify-between gap-4 max-w-[960px] w-full my-0 mx-auto"
      >
        <BrandMark productLabel="Email Cloud" />
        <div className="flex items-center gap-2.5">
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
        className="max-w-[520px] w-full my-9 mx-auto"
      >
        <div className="dashboard-panel py-7 px-[30px]" >
          <div className="flex items-center gap-3 mb-3.5">
            <div
              className={`w-11 h-11 rounded-[11px] text-[#ffffff] grid place-items-center shrink-0 ${(accepted) ? "bg-[#10b981]" : "bg-[#1374f8]"}`} 
            >
              {accepted ? <CheckCircle2 size={22} /> : <MailCheck size={22} />}
            </div>
            <div>
              <div className="page-eyebrow mb-0.5" >
                WORKSPACE INVITATION
              </div>
              <h1 className="m-0 text-[22px] font-[750] text-[#0f172a] dark:text-[#f8fafc]">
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
              <p className="mt-0 mx-0 mb-5 text-[14px] leading-[1.65] text-[#64748b] dark:text-[#94a3b8]">
                You’ve been invited to collaborate in a NanoMailer workspace. Sign in with the
                invited email address or create a new account to accept and enter the workspace.
              </p>

              <div className="flex flex-col gap-2.5">
                <Link
                  href={loginHref}
                  className="button button-primary w-full justify-center"
                  
                >
                  <LogIn size={15} />
                  <span>Sign in to accept invitation</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href={signupHref}
                  className="button button-secondary w-full justify-center"
                  
                >
                  <UserPlus size={15} />
                  <span>Create account to accept</span>
                </Link>
              </div>
            </>
          ) : accepted ? (
            <div className="flex flex-col gap-3.5">
              <p className="m-0 text-[14px] leading-[1.6] text-[#64748b] dark:text-[#94a3b8]">
                You now have access to{' '}
                <strong>{matchingInvitation?.name || 'the workspace'}</strong>. Redirecting you to
                the dashboard…
              </p>
              <Link
                href="/app/overview"
                className="button button-primary w-full justify-center"
                
              >
                <span>Open Dashboard</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-0 mx-0 mb-[18px] text-[14px] leading-[1.65] text-[#64748b] dark:text-[#94a3b8]">
                {currentEmail ? (
                  <>
                    Signed in as <strong>{currentEmail}</strong>.{' '}
                  </>
                ) : null}
                Confirm below to accept this workspace invitation.
              </p>

              {workspacesLoading && !workspacesRes ? (
                <div
                  className="flex items-center gap-2.5 p-3.5 rounded-[10px] border border-solid border-[#e2e8f0] dark:border-[#475569] bg-[#f8fafc] dark:bg-[#0f172a] mb-[18px] text-[13.5px] text-[#64748b] dark:text-[#94a3b8]"
                >
                  <Loader2 size={16} className="animate-spin" />
                  <span>Checking invitation details…</span>
                </div>
              ) : matchingInvitation ? (
                <div
                  className="flex items-center justify-between gap-3 py-3.5 px-4 rounded-[10px] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] mb-[18px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-[9px] bg-[#1374f8] text-[#ffffff] grid place-items-center shrink-0"
                    >
                      <Building2 size={18} />
                    </div>
                    <div className="min-w-0">
                      <b className="block text-[14px] text-[#0f172a] dark:text-[#f8fafc]">
                        {matchingInvitation.name}
                      </b>
                      <small className="text-[#475569] dark:text-[#cbd5e1] text-[12.5px]">
                        Expires {new Date(matchingInvitation.expires_at).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                  <StatusBadge status={matchingInvitation.access.toUpperCase()} />
                </div>
              ) : null}

              {errorMsg && (
                <div className="transactional-error-banner mb-4"  role="alert">
                  <AlertCircle size={17} />
                  <div className="error-body">
                    <strong>Unable to accept invitation:</strong>
                    <p>{errorMsg}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 flex-wrap">
                <button
                  type="button"
                  className="button button-primary flex-1"
                  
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
                <div className="mt-3.5 text-center">
                  <Link
                    href="/app/overview"
                    className="text-[13px] text-[#2563eb] font-semibold"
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
        className="max-w-[960px] w-full my-0 mx-auto flex items-center justify-between text-[13px] text-[#64748b] dark:text-[#94a3b8]"
      >
        <span>© 2026 NanoMailer</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={14} /> Secure workspace invitation
        </span>
      </footer>
    </div>
  )
}
