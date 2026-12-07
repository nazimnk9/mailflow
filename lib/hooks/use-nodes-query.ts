'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-client'
import {
  nodesApi,
  type GetDedicatedNodeResponse,
  type ListAvailableNodesResponse,
  type ReleaseNodeResponse,
  type SelectNodeResponse,
} from '@/lib/api/nodes'

export const NODES_QUERY_KEYS = {
  dedicated: ['dedicated-node'] as const,
  available: ['available-nodes'] as const,
}

export function useDedicatedNodeQuery(enabled = true) {
  return useQuery<GetDedicatedNodeResponse, ApiError>({
    queryKey: NODES_QUERY_KEYS.dedicated,
    queryFn: () => nodesApi.getDedicatedNode(),
    enabled,
    staleTime: 30 * 1000,
  })
}

export function useAvailableNodesQuery(enabled = true) {
  return useQuery<ListAvailableNodesResponse, ApiError>({
    queryKey: NODES_QUERY_KEYS.available,
    queryFn: () => nodesApi.listAvailableNodes(),
    enabled,
    staleTime: 15 * 1000,
  })
}

export function useSelectNodeMutation() {
  const queryClient = useQueryClient()

  return useMutation<SelectNodeResponse, ApiError, string>({
    mutationFn: (nodeId: string) => nodesApi.selectNode(nodeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NODES_QUERY_KEYS.dedicated })
      queryClient.invalidateQueries({ queryKey: NODES_QUERY_KEYS.available })
    },
  })
}

export function useReleaseNodeMutation() {
  const queryClient = useQueryClient()

  return useMutation<ReleaseNodeResponse, ApiError, void>({
    mutationFn: () => nodesApi.releaseNode(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NODES_QUERY_KEYS.dedicated })
      queryClient.invalidateQueries({ queryKey: NODES_QUERY_KEYS.available })
    },
  })
}
