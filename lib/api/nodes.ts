import { apiClient } from '@/lib/api-client'

export interface DedicatedNode {
  id: string
  name: string
  hostname: string
  ip_address: string
}

export interface GetDedicatedNodeResponse {
  success: boolean
  message: string | null
  data: DedicatedNode | null
  errors?: unknown
}

export interface ListAvailableNodesResponse {
  success: boolean
  message: string | null
  data: DedicatedNode[]
  errors?: unknown
}

export interface SelectNodeResponse {
  success: boolean
  message: string | null
  data: DedicatedNode
  errors?: unknown
}

export interface ReleaseNodeResponse {
  success: boolean
  message: string | null
  data: null
  errors?: unknown
}

export const nodesApi = {
  /**
   * Fetch current workspace's dedicated IP node (or data: null)
   * GET /api/v1/nodes/get-dedicated-node
   */
  getDedicatedNode(): Promise<GetDedicatedNodeResponse> {
    return apiClient<GetDedicatedNodeResponse>('/v1/nodes/get-dedicated-node', {
      method: 'GET',
    })
  },

  /**
   * List free available IP nodes
   * GET /api/v1/nodes/list-available-nodes
   */
  listAvailableNodes(): Promise<ListAvailableNodesResponse> {
    return apiClient<ListAvailableNodesResponse>('/v1/nodes/list-available-nodes', {
      method: 'GET',
    })
  },

  /**
   * Assign a dedicated IP node to the workspace (Owner only)
   * POST /api/v1/nodes/select-node/{node_id}
   */
  selectNode(nodeId: string): Promise<SelectNodeResponse> {
    return apiClient<SelectNodeResponse>(`/v1/nodes/select-node/${nodeId}`, {
      method: 'POST',
    })
  },

  /**
   * Release current workspace's dedicated IP node (Owner only)
   * POST /api/v1/nodes/release-node
   */
  releaseNode(): Promise<ReleaseNodeResponse> {
    return apiClient<ReleaseNodeResponse>('/v1/nodes/release-node', {
      method: 'POST',
    })
  },
}
