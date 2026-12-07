import { apiClient } from '@/lib/api-client'

export interface ApiResponse<T = any> {
  success: boolean
  message: string | null
  data: T
  errors: any
}

export type WorkspaceAccessRole = 'owner' | 'write' | 'read'

export interface WorkspaceItem {
  id: string
  name: string
  image_url: string
  access: WorkspaceAccessRole
  sending_blocked?: boolean
  sending_blocked_reason?: string
}

export interface WorkspaceInvitation {
  id: string
  workspace_id: string
  name: string
  access: Exclude<WorkspaceAccessRole, 'owner'>
  expires_at: string
}

export interface ListWorkspacesData {
  workspaces: WorkspaceItem[]
  invitations: WorkspaceInvitation[]
}

export interface WorkspaceMember {
  id: string
  user_id: string
  email: string
  full_name: string
  access: WorkspaceAccessRole
  created_at: string
}

export interface WorkspaceSentInvitation {
  id: string
  email: string
  access: Exclude<WorkspaceAccessRole, 'owner'>
  expired: boolean
  expires_at: string
  created_at: string
}

export interface ListMembersData {
  members: WorkspaceMember[]
  invitations: WorkspaceSentInvitation[]
}

export interface InviteMemberPayload {
  email: string
  access: 'read' | 'write'
}

export interface UpdateWorkspacePayload {
  name: string
}

export interface UpdateMemberPermissionsPayload {
  access: 'read' | 'write'
}

export const workspacesApi = {
  /**
   * List all workspaces the current user belongs to and pending invitations
   * GET /api/v1/workspaces/list-workspaces
   */
  listWorkspaces(): Promise<ApiResponse<ListWorkspacesData>> {
    return apiClient<ApiResponse<ListWorkspacesData>>('v1/workspaces/list-workspaces', {
      method: 'GET',
    })
  },

  /**
   * Create a new workspace (if supported by backend) or initialize workspace
   * POST /api/v1/workspaces/create-workspace
   */
  createWorkspace(payload: UpdateWorkspacePayload): Promise<ApiResponse<WorkspaceItem>> {
    return apiClient<ApiResponse<WorkspaceItem>>('v1/workspaces/create-workspace', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  /**
   * Update active workspace name
   * PATCH /api/v1/workspaces/update-workspace (requires X-Workspace-ID)
   */
  updateWorkspace(
    payload: UpdateWorkspacePayload,
    workspaceId?: string
  ): Promise<ApiResponse<{ name: string }>> {
    return apiClient<ApiResponse<{ name: string }>>('v1/workspaces/update-workspace', {
      method: 'PATCH',
      body: JSON.stringify(payload),
      headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
    })
  },

  /**
   * Upload workspace image/logo
   * POST /api/v1/workspaces/upload-image (multipart/form-data with field `file`)
   */
  uploadImage(file: File, workspaceId?: string): Promise<ApiResponse<{ image_url: string }>> {
    const formData = new FormData()
    formData.append('file', file)
    return apiClient<ApiResponse<{ image_url: string }>>('v1/workspaces/upload-image', {
      method: 'POST',
      body: formData,
      headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
    })
  },

  /**
   * Delete workspace image/logo
   * DELETE /api/v1/workspaces/delete-image
   */
  deleteImage(workspaceId?: string): Promise<ApiResponse<{ image_url: string }>> {
    return apiClient<ApiResponse<{ image_url: string }>>('v1/workspaces/delete-image', {
      method: 'DELETE',
      headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
    })
  },

  /**
   * List members and sent invitations in active workspace
   * GET /api/v1/workspaces/list-members
   */
  listMembers(workspaceId?: string): Promise<ApiResponse<ListMembersData>> {
    return apiClient<ApiResponse<ListMembersData>>('v1/workspaces/list-members', {
      method: 'GET',
      headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
    })
  },

  /**
   * Invite a new member to active workspace
   * POST /api/v1/workspaces/invite-member
   */
  inviteMember(
    payload: InviteMemberPayload,
    workspaceId?: string
  ): Promise<ApiResponse<WorkspaceSentInvitation>> {
    return apiClient<ApiResponse<WorkspaceSentInvitation>>('v1/workspaces/invite-member', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
    })
  },

  /**
   * Update member access permissions ('read' | 'write')
   * PATCH /api/v1/workspaces/update-member/:memberId
   */
  updateMemberPermissions(
    memberId: string,
    payload: UpdateMemberPermissionsPayload,
    workspaceId?: string
  ): Promise<ApiResponse<WorkspaceMember>> {
    return apiClient<ApiResponse<WorkspaceMember>>(
      `v1/workspaces/update-member/${encodeURIComponent(memberId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
        headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
      }
    )
  },

  /**
   * Remove a member from active workspace
   * DELETE /api/v1/workspaces/remove-member/:memberId
   */
  removeMember(memberId: string, workspaceId?: string): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(
      `v1/workspaces/remove-member/${encodeURIComponent(memberId)}`,
      {
        method: 'DELETE',
        headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
      }
    )
  },

  /**
   * Accept a pending workspace invitation
   * POST /api/v1/workspaces/accept-invitation/:invitationId
   */
  acceptInvitation(invitationId: string): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(
      `v1/workspaces/accept-invitation/${encodeURIComponent(invitationId)}`,
      {
        method: 'POST',
      }
    )
  },

  /**
   * Revoke a pending sent invitation
   * DELETE /api/v1/workspaces/revoke-invitation/:invitationId
   */
  revokeInvitation(invitationId: string, workspaceId?: string): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(
      `v1/workspaces/revoke-invitation/${encodeURIComponent(invitationId)}`,
      {
        method: 'DELETE',
        headers: workspaceId ? { 'X-Workspace-ID': workspaceId } : undefined,
      }
    )
  },

  /**
   * Leave a workspace
   * DELETE /api/v1/workspaces/leave-workspace/:workspaceId
   */
  leaveWorkspace(workspaceId: string): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(
      `v1/workspaces/leave-workspace/${encodeURIComponent(workspaceId)}`,
      {
        method: 'DELETE',
      }
    )
  },

  /**
   * Delete a workspace (owner only; cannot delete only workspace or while campaign is sending)
   * DELETE /api/v1/workspaces/delete-workspace/:workspaceId
   */
  deleteWorkspace(workspaceId: string): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(
      `v1/workspaces/delete-workspace/${encodeURIComponent(workspaceId)}`,
      {
        method: 'DELETE',
      }
    )
  },
}
