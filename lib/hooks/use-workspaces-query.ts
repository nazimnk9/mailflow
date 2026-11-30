'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  workspacesApi,
  type InviteMemberPayload,
  type UpdateMemberPermissionsPayload,
  type UpdateWorkspacePayload,
} from '@/lib/api/workspaces'
import { authToken } from '@/lib/auth-token'

export const WORKSPACE_QUERY_KEYS = {
  list: ['workspaces'] as const,
  members: (workspaceId?: string | null) => ['workspace-members', workspaceId || 'default'] as const,
}

export function useWorkspacesQuery(enabled = true) {
  return useQuery({
    queryKey: WORKSPACE_QUERY_KEYS.list,
    queryFn: async () => {
      const res = await workspacesApi.listWorkspaces()
      const list = res?.data?.workspaces ?? []
      if (typeof window !== 'undefined') {
        if (list.length > 0) {
          const current = authToken.getWorkspaceId()
          const valid = current && list.some((w) => w.id === current)
          if (!valid) {
            authToken.setWorkspaceId(list[0].id)
          }
        } else {
          authToken.clearWorkspaceId()
        }
      }
      return res
    },
    enabled: enabled && (typeof window === 'undefined' || authToken.isAuthenticated()),
    staleTime: 30_000,
    retry: 1,
  })
}

export function useWorkspaceMembersQuery(workspaceId?: string | null, enabled = true) {
  return useQuery({
    queryKey: WORKSPACE_QUERY_KEYS.members(workspaceId),
    queryFn: () => workspacesApi.listMembers(workspaceId || undefined),
    enabled: enabled && Boolean(workspaceId),
    staleTime: 30_000,
  })
}

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateWorkspacePayload) => workspacesApi.createWorkspace(payload),
    onSuccess: (res) => {
      if (res?.data?.id) {
        authToken.setWorkspaceId(res.data.id)
      }
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useUpdateWorkspaceMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateWorkspacePayload) =>
      workspacesApi.updateWorkspace(payload, workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useUploadWorkspaceImageMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => workspacesApi.uploadImage(file, workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useDeleteWorkspaceImageMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => workspacesApi.deleteImage(workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useInviteMemberMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InviteMemberPayload) =>
      workspacesApi.inviteMember(payload, workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.members(workspaceId) })
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useUpdateMemberPermissionsMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string
      payload: UpdateMemberPermissionsPayload
    }) => workspacesApi.updateMemberPermissions(memberId, payload, workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.members(workspaceId) })
    },
  })
}

export function useRemoveMemberMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (memberId: string) =>
      workspacesApi.removeMember(memberId, workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.members(workspaceId) })
    },
  })
}

export function useAcceptInvitationMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invitationId: string) => workspacesApi.acceptInvitation(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useRevokeInvitationMutation(workspaceId?: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invitationId: string) =>
      workspacesApi.revokeInvitation(invitationId, workspaceId || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.members(workspaceId) })
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useLeaveWorkspaceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (workspaceId: string) => workspacesApi.leaveWorkspace(workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}

export function useDeleteWorkspaceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (workspaceId: string) => workspacesApi.deleteWorkspace(workspaceId),
    onSuccess: (_res, workspaceId) => {
      if (authToken.getWorkspaceId() === workspaceId) {
        authToken.clearWorkspaceId()
      }
      queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEYS.list })
    },
  })
}
