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
      className="dashboard-layout min-h-[100vh] flex flex-col justify-between p-6"
      
    >
      <header
        className="flex items-center justify-between gap-4 max-w-[960px] w-full my-0 mx-auto"
      >
        <BrandMark productLabel="Email Cloud" />
        <div className="flex items-center gap-2.5">
          <ThemeToggle variant="icon" />
          <button type="button" className="button button-secondary" onClick={onSignOut}>
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main
        className="max-w-[560px] w-full my-8 mx-auto"
      >
        <div className="dashboard-panel py-7 px-[30px]" >
          <div className="flex items-center gap-3 mb-3.5">
            <div
              className="w-11 h-11 rounded-[11px] bg-[#1374f8] text-[#ffffff] grid place-items-center shrink-0"
            >
              <Building2 size={21} />
            </div>
            <div>
              <div className="page-eyebrow mb-0.5" >
                WORKSPACE SETUP REQUIRED
              </div>
              <h1 className="m-0 text-[22px] font-[750] text-[#0f172a] dark:text-[#f8fafc]">
                Create or join a workspace
              </h1>
            </div>
          </div>

          <p className="mt-0 mx-0 mb-5 text-[14px] leading-[1.6] text-[#64748b] dark:text-[#94a3b8]">
            {userEmail ? (
              <>
                Signed in as <strong>{userEmail}</strong>.{' '}
              </>
            ) : null}
            You need an active workspace before accessing the NanoMailer dashboard, domains, campaigns,
            and API keys.
          </p>

          {errorMsg && (
            <div className="transactional-error-banner mb-4"  role="alert">
              <AlertCircle size={17} />
              <div className="error-body">
                <strong>Unable to proceed:</strong>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          {invitations.length > 0 && (
            <div className="mb-[22px]">
              <div
                className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8] mb-2.5"
              >
                Pending Invitations ({invitations.length})
              </div>
              <div className="flex flex-col gap-2.5">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between gap-3 py-3 px-3.5 border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a]"
                  >
                    <div className="min-w-0">
                      <div className="font-[650] text-[14px] text-[#0f172a] dark:text-[#f8fafc]">
                        {inv.name}
                      </div>
                      <div className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                        Role: <strong className="capitalize">{inv.access}</strong> ·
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

          <form onSubmit={handleCreateWorkspace} className="flex flex-col gap-3.5">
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

            <div className="flex gap-2.5 flex-wrap">
              <button
                type="submit"
                className="button button-primary flex-1"
                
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
        className="max-w-[960px] w-full my-0 mx-auto flex items-center justify-between text-[13px] text-[#64748b] dark:text-[#94a3b8]"
      >
        <span>© 2026 NanoMailer</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={14} /> Workspace access protected
        </span>
      </footer>
    </div>
  )
}
