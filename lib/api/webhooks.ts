import { apiClient } from '@/lib/api-client'

export type WebhookEventType =
  | 'mail.sent'
  | 'mail.delivered'
  | 'mail.deferred'
  | 'mail.bounced'
  | 'mail.failed'
  | 'mail.opened'
  | 'mail.clicked'

export const WEBHOOK_EVENT_TYPES: { event: WebhookEventType; description: string }[] = [
  { event: 'mail.sent', description: "Handed to the recipient's mail server" },
  { event: 'mail.delivered', description: "Accepted by the recipient's mail server" },
  { event: 'mail.deferred', description: 'Delayed; NanoMailer retries' },
  { event: 'mail.bounced', description: "Rejected by the recipient's mail server" },
  { event: 'mail.failed', description: "Couldn't be sent" },
  { event: 'mail.opened', description: 'First open only (a click with no earlier open also sends it)' },
  { event: 'mail.clicked', description: 'Every click on a link, with data.url' },
]

export interface WebhookItem {
  id: string
  url: string
  events: WebhookEventType[] | string[]
  is_enabled: boolean
  created_at: string
  updated_at: string
}

export interface WebhookWithSecret extends WebhookItem {
  secret?: string
}

export interface ListWebhooksResponse {
  success: boolean
  message: string | null
  data: WebhookItem[]
  errors?: unknown
}

export interface AddWebhookPayload {
  url: string
  events: string[]
}

export interface AddWebhookResponse {
  success: boolean
  message: string | null
  data: WebhookWithSecret
  errors?: unknown
}

export interface UpdateWebhookPayload {
  url?: string
  events?: string[]
  is_enabled?: boolean
}

export interface UpdateWebhookResponse {
  success: boolean
  message: string | null
  data: WebhookItem
  errors?: unknown
}

export interface DeleteWebhookResponse {
  success: boolean
  message: string | null
  data: null
  errors?: unknown
}

export interface TestWebhookResponse {
  success: boolean
  message: string | null
  data: { status_code?: number } | null
  errors?: unknown
}

export const webhooksApi = {
  /**
   * List workspace webhooks (secret is never included)
   * GET /api/v1/webhooks/list-webhooks
   */
  listWebhooks(): Promise<ListWebhooksResponse> {
    return apiClient<ListWebhooksResponse>('/v1/webhooks/list-webhooks', {
      method: 'GET',
    })
  },

  /**
   * Add a new webhook (up to 5 HTTPS URLs, Owner only)
   * POST /api/v1/webhooks/add-webhook
   */
  addWebhook(payload: AddWebhookPayload): Promise<AddWebhookResponse> {
    return apiClient<AddWebhookResponse>('/v1/webhooks/add-webhook', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  /**
   * Update webhook url, events, or is_enabled pause toggle (Owner only)
   * PATCH /api/v1/webhooks/update-webhook/{webhook_id}
   */
  updateWebhook(webhookId: string, payload: UpdateWebhookPayload): Promise<UpdateWebhookResponse> {
    return apiClient<UpdateWebhookResponse>(`/v1/webhooks/update-webhook/${webhookId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  /**
   * Delete a webhook (Owner only)
   * DELETE /api/v1/webhooks/delete-webhook/{webhook_id}
   */
  deleteWebhook(webhookId: string): Promise<DeleteWebhookResponse> {
    return apiClient<DeleteWebhookResponse>(`/v1/webhooks/delete-webhook/${webhookId}`, {
      method: 'DELETE',
    })
  },

  /**
   * Send a signed test event right away (Owner only)
   * POST /api/v1/webhooks/test-webhook/{webhook_id}
   */
  testWebhook(webhookId: string): Promise<TestWebhookResponse> {
    return apiClient<TestWebhookResponse>(`/v1/webhooks/test-webhook/${webhookId}`, {
      method: 'POST',
    })
  },
}
