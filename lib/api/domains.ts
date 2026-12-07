import { apiClient } from '@/lib/api-client'

export interface DnsRecord {
  id: string
  purpose: string
  type: string
  host: string
  value: string
  priority: number | null
  is_verified: boolean
}

export interface DomainItem {
  id: string
  name: string
  is_verified: boolean
  dns_records: DnsRecord[]
  created_at: string
}

export interface CreateDomainPayload {
  name: string
}

export interface CreateDomainResponse {
  data: DomainItem
  success: boolean
  message: string
  errors?: string
}

export interface GetDomainsResponse {
  data: DomainItem[]
  success: boolean
  message: string
  errors?: string
}

export interface GetDomainByIdResponse {
  data: DomainItem
  success: boolean
  message: string
  errors?: string
}

export interface DeleteDomainResponse {
  success: boolean
  message: string
  data?: string
  errors?: string
}

export const domainsApi = {
  /**
   * Fetch all sending domains
   * GET /api/v1/domains/list-domains
   */
  getDomains(): Promise<GetDomainsResponse> {
    return apiClient<GetDomainsResponse>('/v1/domains/list-domains', {
      method: 'GET',
    })
  },

  /**
   * Fetch a specific domain by ID
   * GET /api/v1/domains/get-domain/{domain_id}
   */
  getDomainById(domainId: string): Promise<GetDomainByIdResponse> {
    return apiClient<GetDomainByIdResponse>(`/v1/domains/get-domain/${domainId}`, {
      method: 'GET',
    })
  },

  /**
   * Add a new sending domain
   * POST /api/v1/domains/add-domain
   */
  createDomain(payload: CreateDomainPayload): Promise<CreateDomainResponse> {
    return apiClient<CreateDomainResponse>('/v1/domains/add-domain', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  /**
   * Delete a domain by ID
   * DELETE /api/v1/domains/delete-domain/{domain_id}
   */
  deleteDomain(domainId: string): Promise<DeleteDomainResponse> {
    return apiClient<DeleteDomainResponse>(`/v1/domains/delete-domain/${domainId}`, {
      method: 'DELETE',
    })
  },

  /**
   * Verify domain DNS configuration
   * POST /api/v1/domains/verify-domain/{domain_id}
   */
  verifyDomain(domainId: string): Promise<GetDomainByIdResponse> {
    return apiClient<GetDomainByIdResponse>(`/v1/domains/verify-domain/${domainId}`, {
      method: 'POST',
    })
  },

  /**
   * Quiet DNS check without scheduling follow-up checks or emails
   * POST /api/v1/domains/check-domain/{domain_id}
   */
  checkDomain(domainId: string): Promise<GetDomainByIdResponse> {
    return apiClient<GetDomainByIdResponse>(`/v1/domains/check-domain/${domainId}`, {
      method: 'POST',
    })
  },
}
