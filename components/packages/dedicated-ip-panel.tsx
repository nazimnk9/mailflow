'use client'

import { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Server,
  ShieldCheck,
} from '@/components/solar-icons'
import { formatApiErrorMessage } from '@/lib/api-client'
import { authToken } from '@/lib/auth-token'
import {
  useAvailableNodesQuery,
  useDedicatedNodeQuery,
  useReleaseNodeMutation,
  useSelectNodeMutation,
} from '@/lib/hooks/use-nodes-query'
import { useWorkspacesQuery } from '@/lib/hooks/use-workspaces-query'

interface DedicatedIpPanelProps {
  packageAllowsDedicatedIp: boolean
  onAction: (message: string) => void
}

export function DedicatedIpPanel({
  packageAllowsDedicatedIp,
  onAction,
}: DedicatedIpPanelProps) {
  const { data: workspacesRes } = useWorkspacesQuery()
  const isOwner = useMemo(() => {
    const list = workspacesRes?.data?.workspaces ?? []
    const storedId = typeof window !== 'undefined' ? authToken.getWorkspaceId() : null
    const active = list.find((w) => w.id === storedId) ?? list[0]
    return active?.access === 'owner'
  }, [workspacesRes])

  const {
    data: dedicatedRes,
    isLoading: dedicatedLoading,
    refetch: refetchDedicated,
  } = useDedicatedNodeQuery()
  const dedicatedNode = dedicatedRes?.data ?? null

  const {
    data: availableRes,
    isLoading: availableLoading,
    refetch: refetchAvailable,
    isRefetching: availableRefetching,
  } = useAvailableNodesQuery(!dedicatedNode && packageAllowsDedicatedIp)
  const availableNodes = availableRes?.data ?? []

  const selectNodeMutation = useSelectNodeMutation()
  const releaseNodeMutation = useReleaseNodeMutation()

  const [selectingNodeId, setSelectingNodeId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSelectNode = async (nodeId: string, ipAddress: string) => {
    setErrorMsg(null)
    setSelectingNodeId(nodeId)
    try {
      const res = await selectNodeMutation.mutateAsync(nodeId)
      onAction(res?.message || `Dedicated IP ${ipAddress} selected.`)
    } catch (err: unknown) {
      const apiErr = err as { status?: number }
      const msg = formatApiErrorMessage(err, 'Failed to select dedicated IP.')
      setErrorMsg(msg)
      if (apiErr?.status === 404) {
        refetchAvailable()
      }
      onAction(msg)
    } finally {
      setSelectingNodeId(null)
    }
  }

  const handleReleaseNode = async () => {
    setErrorMsg(null)
    try {
      const res = await releaseNodeMutation.mutateAsync()
      onAction(res?.message || 'Dedicated IP released.')
      refetchDedicated()
    } catch (err: unknown) {
      const msg = formatApiErrorMessage(err, 'Failed to release dedicated IP.')
      setErrorMsg(msg)
      onAction(msg)
    }
  }

  return (
    <section className="data-panel p-6 mb-6 bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[12px]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-[10px] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#2563eb] dark:text-[#93c5fd] inline-flex items-center justify-center shrink-0">
            <Server size={18} />
          </span>
          <div>
            <h2 className="text-[16px] m-0 text-[#0f172a] dark:text-[#f8fafc]">
              Dedicated Sending IP
            </h2>
            <p className="text-[13px] mt-0.5 mb-0 text-[#64748b] dark:text-[#94a3b8]">
              Assign a dedicated server IP to isolate and control your workspace sending reputation.
            </p>
          </div>
        </div>
        {!dedicatedNode && packageAllowsDedicatedIp && (
          <button
            type="button"
            className="button button-secondary"
            disabled={availableRefetching}
            onClick={() => refetchAvailable()}
          >
            <RefreshCw size={13} className={availableRefetching ? 'animate-spin' : ''} />
            <span>Refresh IPs</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div
          className="mb-4 p-3 rounded-[8px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#b91c1c] dark:text-[#fca5a5] text-[13px] flex items-center gap-2"
          role="alert"
        >
          <AlertCircle size={15} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {dedicatedLoading ? (
        <div className="p-4 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
          Loading dedicated IP status…
        </div>
      ) : dedicatedNode ? (
        <div className="p-4 rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <strong className="font-mono text-[15px] text-[#0f172a] dark:text-[#f8fafc]">
                  {dedicatedNode.ip_address}
                </strong>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ecfdf5] dark:bg-[rgba(16,185,129,0.14)] text-[#15803d] dark:text-[#6ee7b7]">
                  Active
                </span>
              </div>
              <div className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5 font-mono">
                {dedicatedNode.name} · {dedicatedNode.hostname}
              </div>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              className="button button-secondary text-[#dc2626] dark:text-[#fca5a5]"
              disabled={releaseNodeMutation.isPending}
              onClick={handleReleaseNode}
            >
              {releaseNodeMutation.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Releasing…
                </>
              ) : (
                <span>Release Dedicated IP</span>
              )}
            </button>
          )}
        </div>
      ) : !packageAllowsDedicatedIp ? (
        <div className="p-4 rounded-[10px] bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] border border-solid border-[#fde68a] dark:border-[rgba(245,158,11,0.35)] text-[#92400e] dark:text-[#fbbf24] text-[13px] flex items-center gap-2.5">
          <ShieldCheck size={16} className="shrink-0" />
          <span>
            Your package doesn&apos;t include a dedicated IP. Upgrade to a plan with{' '}
            <strong>Dedicated IP</strong> support below to select your own sending server.
          </span>
        </div>
      ) : availableLoading ? (
        <div className="p-4 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
          Loading available IP nodes…
        </div>
      ) : availableNodes.length === 0 ? (
        <div className="p-4 rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] text-[13px] text-[#64748b] dark:text-[#94a3b8]">
          No free dedicated IP nodes are available right now. Please refresh shortly.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {availableNodes.map((node) => {
            const isSelecting = selectingNodeId === node.id
            return (
              <div
                key={node.id}
                className="w-full p-4 rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="w-8 h-8 rounded-[8px] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#2563eb] dark:text-[#93c5fd] inline-flex items-center justify-center shrink-0">
                    <Server size={15} />
                  </span>
                  <div className="min-w-0">
                    <strong className="block font-mono text-[14.5px] text-[#0f172a] dark:text-[#f8fafc]">
                      {node.ip_address}
                    </strong>
                    <small className="block text-[12.5px] font-mono text-[#64748b] dark:text-[#94a3b8] truncate">
                      {node.name} · {node.hostname}
                    </small>
                  </div>
                </div>
                {isOwner && (
                  <button
                    type="button"
                    className="button button-primary button-sm shrink-0 ml-auto"
                    disabled={selectNodeMutation.isPending}
                    onClick={() => handleSelectNode(node.id, node.ip_address)}
                  >
                    {isSelecting ? <Loader2 size={13} className="animate-spin" /> : 'Select IP'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
