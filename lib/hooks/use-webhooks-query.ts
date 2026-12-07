'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-client'
import {
  webhooksApi,
  type AddWebhookPayload,
  type AddWebhookResponse,
  type DeleteWebhookResponse,
  type ListWebhooksResponse,
  type TestWebhookResponse,
  type UpdateWebhookPayload,
  type UpdateWebhookResponse,
} from '@/lib/api/webhooks'

export const WEBHOOKS_QUERY_KEY = ['webhooks'] as const

export function useWebhooksQuery(enabled = true) {
  return useQuery<ListWebhooksResponse, ApiError>({
    queryKey: WEBHOOKS_QUERY_KEY,
    queryFn: () => webhooksApi.listWebhooks(),
    enabled,
    staleTime: 30 * 1000,
  })
}

export function useAddWebhookMutation() {
  const queryClient = useQueryClient()

  return useMutation<AddWebhookResponse, ApiError, AddWebhookPayload>({
    mutationFn: (payload) => webhooksApi.addWebhook(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEBHOOKS_QUERY_KEY })
    },
  })
}

export function useUpdateWebhookMutation() {
  const queryClient = useQueryClient()

  return useMutation<
    UpdateWebhookResponse,
    ApiError,
    { webhookId: string; payload: UpdateWebhookPayload }
  >({
    mutationFn: ({ webhookId, payload }) => webhooksApi.updateWebhook(webhookId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEBHOOKS_QUERY_KEY })
    },
  })
}

export function useDeleteWebhookMutation() {
  const queryClient = useQueryClient()

  return useMutation<DeleteWebhookResponse, ApiError, string>({
    mutationFn: (webhookId) => webhooksApi.deleteWebhook(webhookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEBHOOKS_QUERY_KEY })
    },
  })
}

export function useTestWebhookMutation() {
  return useMutation<TestWebhookResponse, ApiError, string>({
    mutationFn: (webhookId) => webhooksApi.testWebhook(webhookId),
  })
}
