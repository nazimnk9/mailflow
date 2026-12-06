'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Braces,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  HardDrive,
  Info,
  Key,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from '@/components/solar-icons'
import {
  useApiKeysQuery,
  useCreateApiKeyMutation,
  useDeleteApiKeyMutation,
} from '@/lib/hooks/use-api-keys-query'
import type { ApiKeyCreatedItem, ApiKeyItem } from '@/lib/api/api-keys'
import { formatApiErrorMessage } from '@/lib/api-client'
import { TableSkeleton } from '@/components/skeleton-loader'
import { TablePagination } from '@/components/table-pagination'

import {
  type ApiKeysManagementProps,
  type CodeLanguage,
  type ExpiryOption,
  type SectionTab,
  getInitialApiKeysTab,
} from '@/components/api-keys/api-keys.types'

export function ApiKeysManagement({
  route = 'api-keys',
  onAction,
  initialCreateOpen = false,
}: ApiKeysManagementProps) {
  const getInitialTab = getInitialApiKeysTab

  const [activeTab, setActiveTab] = useState<SectionTab>(getInitialTab(route))

  // Sync tab if route prop changes
  useEffect(() => {
    setActiveTab(getInitialTab(route))
  }, [route])

  // Tab switch handler with browser URL sync (without page reload)
  const handleTabChange = (tab: SectionTab) => {
    setActiveTab(tab)
    const targetUrl =
      tab === 'keys'
        ? '/app/api-keys'
        : tab === 'smtp'
        ? '/app/api-keys/smtp'
        : '/app/api-keys/quickstart'
    window.history.pushState(null, '', targetUrl)
  }

  // Query for all API keys (GET /api-keys returns prefix only, never raw secret key)
  const {
    data: apiKeysResponse,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useApiKeysQuery()

  // Mutations
  const createApiKeyMutation = useCreateApiKeyMutation()
  const deleteApiKeyMutation = useDeleteApiKeyMutation()

  // Local state
  const [searchQuery, setSearchQuery] = useState('')
  const [accessFilter, setAccessFilter] = useState<'all' | 'read' | 'write'>('all')

  // Multi-step modal state (Step 1: Configure form, Step 2: Show & copy generated secret key)
  const [isCreateOpen, setIsCreateOpen] = useState(initialCreateOpen)
  const [createStep, setCreateStep] = useState<1 | 2>(1)
  const [createdKeyData, setCreatedKeyData] = useState<ApiKeyCreatedItem | null>(null)
  const [showKeySecret, setShowKeySecret] = useState(false)
  const [copiedKey, setCopiedKey] = useState(false)

  // Revoke state
  const [keyToDelete, setKeyToDelete] = useState<ApiKeyItem | null>(null)
  const [copiedPrefixId, setCopiedPrefixId] = useState<string | null>(null)

  // Form state
  const [keyName, setKeyName] = useState('')
  const [keyAccess, setKeyAccess] = useState<'read' | 'write'>('read')
  const [keyExpiry, setKeyExpiry] = useState<ExpiryOption>('30d')
  const [formError, setFormError] = useState<string | null>(null)

  // Quick start code tab state
  const [activeCodeLang, setActiveCodeLang] = useState<CodeLanguage>('cURL')
  const [copiedCode, setCopiedCode] = useState(false)

  // SMTP credentials copied state
  const [copiedSmtpField, setCopiedSmtpField] = useState<string | null>(null)

  // Api keys list from backend
  const apiKeysList = useMemo(() => {
    return apiKeysResponse?.data || []
  }, [apiKeysResponse])

  // Filtered keys
  const filteredKeys = useMemo(() => {
    return apiKeysList.filter((item) => {
      const matchesSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        item.prefix.toLowerCase().includes(searchQuery.toLowerCase().trim())

      const matchesAccess =
        accessFilter === 'all' || item.access.toLowerCase() === accessFilter

      return matchesSearch && matchesAccess
    })
  }, [apiKeysList, searchQuery, accessFilter])

  // Pagination state (Standard format matching dashboard tables)
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(6)

  // Reset pageIndex on filter or search changes
  useEffect(() => {
    setPageIndex(0)
  }, [searchQuery, accessFilter])

  // Paginated keys for current view
  const paginatedKeys = useMemo(() => {
    const start = pageIndex * pageSize
    return filteredKeys.slice(start, start + pageSize)
  }, [filteredKeys, pageIndex, pageSize])

  // Metrics
  const totalKeys = apiKeysList.length
  const readWriteCount = apiKeysList.filter((k) => k.access.toLowerCase() === 'write').length
  const readOnlyCount = apiKeysList.filter((k) => k.access.toLowerCase() === 'read').length

  // Calculate ISO string for expires_at based on chosen option
  const calculateExpiresAt = (option: ExpiryOption): string | null => {
    const now = new Date()
    switch (option) {
      case '30d':
        now.setDate(now.getDate() + 30)
        return now.toISOString()
      case '90d':
        now.setDate(now.getDate() + 90)
        return now.toISOString()
      case '1y':
        now.setFullYear(now.getFullYear() + 1)
        return now.toISOString()
      case 'never':
      default:
        return null
    }
  }

  // Open Create Modal in Step 1
  const handleOpenCreateModal = (defaultAccess: 'read' | 'write' = 'read') => {
    setCreateStep(1)
    setCreatedKeyData(null)
    setKeyName('')
    setKeyAccess(defaultAccess)
    setKeyExpiry('30d')
    setFormError(null)
    setShowKeySecret(false)
    setCopiedKey(false)
    setIsCreateOpen(true)
  }

  // Close Create Modal
  const handleCloseCreateModal = () => {
    if (createApiKeyMutation.isPending) return
    setIsCreateOpen(false)
    setCreateStep(1)
    setCreatedKeyData(null)
    setKeyName('')
    setKeyAccess('read')
    setKeyExpiry('30d')
    setFormError(null)
    setShowKeySecret(false)
    setCopiedKey(false)
  }

  // Handle Create API Key submission -> Advances to Step 2 within the same modal
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const trimmedName = keyName.trim()
    if (!trimmedName) {
      setFormError('Please enter a name for your API key.')
      return
    }

    const payload = {
      name: trimmedName,
      access: keyAccess,
      expires_at: calculateExpiresAt(keyExpiry),
    }

    try {
      const response = await createApiKeyMutation.mutateAsync(payload)
      if (response.success && response.data) {
        // Stay in the same modal and advance to Step 2
        setCreatedKeyData(response.data)
        setCreateStep(2)
        onAction(`API key "${response.data.name}" generated. Copy your key now.`)
      } else {
        setFormError(response.message || 'Failed to create API key.')
      }
    } catch (err) {
      const message = formatApiErrorMessage(err, 'Failed to create API key. Please check your input.')
      setFormError(message)
    }
  }

  // Handle Revoke / Delete
  const handleConfirmDelete = async () => {
    if (!keyToDelete) return
    try {
      await deleteApiKeyMutation.mutateAsync(keyToDelete.id)
      onAction(`API key "${keyToDelete.name}" was revoked.`)
      setKeyToDelete(null)
    } catch (err) {
      const message = formatApiErrorMessage(err, 'Failed to revoke API key.')
      onAction(`Error: ${message}`)
    }
  }

  // Copy raw secret key from Step 2
  const copyRawKey = async (keyText: string) => {
    try {
      await navigator.clipboard.writeText(keyText)
      setCopiedKey(true)
      onAction('API key copied to clipboard.')
      setTimeout(() => setCopiedKey(false), 2500)
    } catch {
      onAction('Clipboard access is restricted.')
    }
  }

  // Copy prefix from table
  const copyPrefix = async (prefix: string, keyId: string) => {
    try {
      await navigator.clipboard.writeText(prefix)
      setCopiedPrefixId(keyId)
      onAction(`Prefix "${prefix}" copied.`)
      setTimeout(() => setCopiedPrefixId(null), 2000)
    } catch {
      onAction('Clipboard access is restricted.')
    }
  }

  // Generic text copier
  const copyTextToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSmtpField(fieldName)
      onAction(`Copied ${fieldName} to clipboard.`)
      setTimeout(() => setCopiedSmtpField(null), 2000)
    } catch {
      onAction('Clipboard access is restricted.')
    }
  }

  // Quick start code snippets requested by user
  const codeSnippets: Record<CodeLanguage, string> = {
    cURL: `curl "$API_URL/api/v1/mails/send-mail" \\
  -H "Authorization: Bearer $MAILER_API_KEY" \\
  -H "X-Workspace-ID: $WORKSPACE_ID" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from_email": "no-reply@yourdomain.com",
    "to": ["customer@example.com"],
    "subject": "Your server is ready",
    "html": "<p>Your VPS <b>vps-sg-142</b> is online.</p>"
  }'`,
    'Node.js': `const res = await fetch(\`\${process.env.API_URL}/api/v1/mails/send-mail\`, {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.MAILER_API_KEY}\`,
    "X-Workspace-ID": process.env.WORKSPACE_ID || "",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from_email: "no-reply@yourdomain.com",
    to: ["customer@example.com"],
    subject: "Your server is ready",
    html: "<p>Your VPS <b>vps-sg-142</b> is online.</p>",
  }),
});`,
    Python: `import os, requests

requests.post(
    f"{os.environ['API_URL']}/api/v1/mails/send-mail",
    headers={
        "Authorization": f"Bearer {os.environ['MAILER_API_KEY']}",
        "X-Workspace-ID": os.environ["WORKSPACE_ID"],
    },
    json={
        "from_email": "no-reply@yourdomain.com",
        "to": ["customer@example.com"],
        "subject": "Your server is ready",
        "html": "<p>Your VPS <b>vps-sg-142</b> is online.</p>",
    },
)`,
  }

  // Copy snippet
  const handleCopyCodeSnippet = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippets[activeCodeLang])
      setCopiedCode(true)
      onAction(`${activeCodeLang} snippet copied to clipboard.`)
      setTimeout(() => setCopiedCode(false), 2500)
    } catch {
      onAction('Clipboard access is restricted.')
    }
  }

  // Format date helper
  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'Never'
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateStr
    }
  }

  // Check if a key is expired
  const isKeyExpired = (expiresAtStr?: string | null) => {
    if (!expiresAtStr) return false
    try {
      const d = new Date(expiresAtStr)
      return d.getTime() < Date.now()
    } catch {
      return false
    }
  }

  return (
    <>
      {/* Page Heading Row */}
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            DEVELOPER TOOLS <span>/</span>{' '}
            {activeTab === 'keys'
              ? 'API KEYS'
              : activeTab === 'smtp'
              ? 'SMTP RELAY'
              : 'QUICK START'}
          </div>
          <h1>
            {activeTab === 'keys'
              ? 'API keys'
              : activeTab === 'smtp'
              ? 'SMTP relay'
              : 'Quick start'}
          </h1>
          <p>
            {activeTab === 'keys'
              ? 'Generate and manage secret keys for authenticating API requests.'
              : activeTab === 'smtp'
              ? 'Use these credentials in WordPress, WHMCS, Laravel or any application that speaks SMTP.'
              : 'Send your first transactional email in minutes using our REST API.'}
          </p>
        </div>
        <div className="page-heading-actions">
          {activeTab === 'keys' && (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => refetch()}
              disabled={isRefetching || isLoading}
              title="Refresh API keys"
            >
              <RefreshCw
                size={14}
                className={isRefetching || isLoading ? 'animate-spin' : ''}
              />
              <span>Refresh</span>
            </button>
          )}
          <button
            type="button"
            className="button button-primary"
            onClick={() => handleOpenCreateModal('write')}
          >
            <Plus size={15} />
            <span>Create API key</span>
          </button>
        </div>
      </div>

      {/* Persistent Section Navigation Tabs: NEVER HIDDEN ACROSS ALL 3 TABS */}
      <div className="section-tabs mb-[22px]" >
        <button
          type="button"
          className={activeTab === 'keys' ? 'active' : ''}
          onClick={() => handleTabChange('keys')}
        >
          API keys
        </button>
        <button
          type="button"
          className={activeTab === 'smtp' ? 'active' : ''}
          onClick={() => handleTabChange('smtp')}
        >
          SMTP relay
        </button>
        <button
          type="button"
          className={activeTab === 'quickstart' ? 'active' : ''}
          onClick={() => handleTabChange('quickstart')}
        >
          Quick start
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: API KEYS MANAGEMENT VIEW                          */}
      {/* ======================================================== */}
      {activeTab === 'keys' && (
        <>
          {/* Global Query Error Banner if GET fails */}
          {isError && (
            <div
              className="mb-5 py-3.5 px-4 rounded-[10px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#991b1b] dark:text-[#fca5a5] flex items-center gap-3"
            >
              <AlertCircle size={18} className="shrink-0 text-[#dc2626]" />
              <div className="flex-1 text-[13.5px]">
                <strong>Unable to load API keys:</strong>{' '}
                {formatApiErrorMessage(error, 'Failed to connect to backend server.')}
              </div>
              <button
                type="button"
                className="button button-secondary h-[30px] text-[12px]"
                
                onClick={() => refetch()}
              >
                Try again
              </button>
            </div>
          )}

          {/* Metric summary banner */}
          <section
            className="grid grid-cols-[repeat(auto-fit,_minmax(200px,_1fr))] gap-3.5 mb-5"
          >
            <article className="metric-card py-4 px-5" >
              <div className="metric-card-head">
                <span>Total API Keys</span>
                <span className="metric-icon metric-icon-0">
                  <Key size={16} />
                </span>
              </div>
              <div
                className="metric-number text-[26px] mt-1.5"
                
              >
                {totalKeys}
              </div>
              <div className="metric-foot">
                <span>Active credentials</span>
              </div>
            </article>

            <article className="metric-card py-4 px-5" >
              <div className="metric-card-head">
                <span>Read &amp; Write Keys</span>
                <span className="metric-icon metric-icon-1">
                  <CheckCircle2 size={16} />
                </span>
              </div>
              <div
                className="metric-number text-[26px] mt-1.5"
                
              >
                {readWriteCount}
              </div>
              <div className="metric-foot">
                <span>Full API capabilities</span>
              </div>
            </article>

            <article className="metric-card py-4 px-5" >
              <div className="metric-card-head">
                <span>Read-Only Keys</span>
                <span className="metric-icon metric-icon-2">
                  <Lock size={16} />
                </span>
              </div>
              <div
                className="metric-number text-[26px] mt-1.5"
                
              >
                {readOnlyCount}
              </div>
              <div className="metric-foot">
                <span>Restricted access</span>
              </div>
            </article>
          </section>

          {/* Data Panel */}
          <section className="data-panel">
            <div className="data-panel-top">
              <div>
                <h2>Active API credentials</h2>
                <p>
                  {filteredKeys.length.toLocaleString()}{' '}
                  {filteredKeys.length === 1 ? 'credential' : 'credentials'} configured
                </p>
              </div>
            </div>

            {/* Search & Filter Controls */}
            <div className="table-filter-bar">
              <label className="table-search-control">
                <Search size={15} aria-hidden="true" />
                <input
                  aria-label="Search API keys by name or prefix"
                  placeholder="Search keys by name or prefix…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                  >
                    ×
                  </button>
                )}
              </label>
              <div className="table-filter-controls">
                <label className="table-filter-control">
                  {/* <span>Access</span> */}
                  <select
                    aria-label="Filter by access level"
                    value={accessFilter}
                    onChange={(e) => setAccessFilter(e.target.value as any)}
                  >
                    <option value="all">All access types</option>
                    <option value="read">Read only</option>
                    <option value="write">Read &amp; write</option>
                  </select>
                </label>
                <button
                  className="table-reset-button"
                  type="button"
                  disabled={!searchQuery && accessFilter === 'all'}
                  onClick={() => {
                    setSearchQuery('')
                    setAccessFilter('all')
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && <TableSkeleton rows={5} columns={5} />}

            {/* Desktop Table View - Note: RAW SECRET KEY IS NEVER EXPOSED HERE, ONLY PREFIX */}
            {!isLoading && (
              <div className="desktop-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="w-[28%]">Name &amp; Token</th>
                      <th className="w-[16%]">Access</th>
                      <th className="w-[18%]">Created</th>
                      <th className="w-[18%]">Expires</th>
                      <th className="w-[14%]">Last Used</th>
                      <th className="w-[6%] text-right">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredKeys.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="table-empty-state py-12 px-5 text-center"
                          
                        >
                          <div
                            className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-[#f1f5f9] dark:bg-[#0f172a] text-[#64748b] dark:text-[#94a3b8] mb-3"
                          >
                            <Braces size={22} />
                          </div>
                          <h4
                            className="mt-0 mx-0 mb-1.5 text-[15px] font-[650] text-[#1e293b] dark:text-[#f8fafc]"
                          >
                            No API keys found
                          </h4>
                          <p
                            className="mt-0 mx-0 mb-4 text-[13.5px] text-[#64748b] dark:text-[#94a3b8]"
                          >
                            {searchQuery || accessFilter !== 'all'
                              ? 'No keys match your search criteria. Try resetting the filters.'
                              : 'Get started by creating your first API key for sending messages or querying the REST API.'}
                          </p>
                          {!searchQuery && accessFilter === 'all' && (
                            <button
                              type="button"
                              className="button button-primary"
                              onClick={() => handleOpenCreateModal('write')}
                            >
                              <Plus size={14} /> Create API key
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      paginatedKeys.map((item) => {
                        const expired = isKeyExpired(item.expires_at)
                        const isWrite = item.access.toLowerCase() === 'write'

                        return (
                          <tr key={item.id}>
                            {/* Name & Token: ONLY PREFIX IS SHOWN */}
                            <td>
                              <div className="table-name-cell">
                                <span
                                  className={`table-row-avatar grid place-items-center w-8 h-8 rounded-[8px] ${(isWrite) ? "bg-[#ecfdf5] dark:bg-[rgba(16,185,129,0.14)]" : "bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)]"} ${(isWrite) ? "text-[#059669]" : "text-[#2563eb]"}`}
                                  
                                >
                                  <Key size={15} />
                                </span>
                                <div
                                  className="flex flex-col gap-[3px]"
                                >
                                  <b className="text-[#0f172a] dark:text-[#f8fafc] text-[13.5px]">
                                    {item.name}
                                  </b>
                                  <div
                                    className="inline-flex items-center gap-1.5"
                                  >
                                    <code
                                      className="font-mono text-[12px] text-[#475569] dark:text-[#cbd5e1] bg-[#f1f5f9] dark:bg-[#0f172a] py-[1px] px-1.5 rounded-[4px] tracking-[0.02em]"
                                      title="Token Prefix (Full key is masked for security)"
                                    >
                                      {item.prefix}••••••••
                                    </code>
                                    {/* <button
                                      type="button"
                                      onClick={() => copyPrefix(item.prefix, item.id)}
                                      title="Copy key prefix"
                                      style={{
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color:
                                          copiedPrefixId === item.id
                                            ? '#10b981'
                                            : '#94a3b8',
                                        padding: '2px',
                                        display: 'inline-flex',
                                      }}
                                    >
                                      {copiedPrefixId === item.id ? (
                                        <Check size={13} />
                                      ) : (
                                        <Copy size={13} />
                                      )}
                                    </button> */}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Access */}
                            <td>
                              <span
                                className={`inline-flex items-center gap-[5px] py-[3px] px-[9px] rounded-[6px] text-[12px] font-semibold ${(isWrite) ? "bg-[#eef2ff] dark:bg-[rgba(59,130,246,0.15)]" : "bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)]"} ${(isWrite) ? "text-[#4338ca]" : "text-[#15803d] dark:text-[#6ee7b7]"}`} style={{ border: `1px solid ${
                                    isWrite ? '#c7d2fe' : '#bbf7d0'
                                  }` }}
                              >
                                {isWrite ? <ShieldAlert size={12} /> : <Lock size={12} />}
                                {isWrite ? 'Read and Write' : 'Read only'}
                              </span>
                            </td>

                            {/* Created */}
                            <td>
                              <span className="text-[13px] text-[#475569] dark:text-[#cbd5e1]">
                                {formatDate(item.created_at)}
                              </span>
                            </td>

                            {/* Expires */}
                            <td>
                              {expired ? (
                                <span
                                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#b91c1c] dark:text-[#fca5a5] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] py-0.5 px-[7px] rounded-[4px]"
                                >
                                  <AlertCircle size={12} /> Expired
                                </span>
                              ) : item.expires_at ? (
                                <span className="text-[13px] text-[#475569] dark:text-[#cbd5e1]">
                                  {formatDate(item.expires_at)}
                                </span>
                              ) : (
                                <span
                                  className="text-[12px] text-[#059669] font-semibold bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)] py-0.5 px-[7px] rounded-[4px]"
                                >
                                  Never
                                </span>
                              )}
                            </td>

                            {/* Last Used */}
                            <td>
                              <span
                                className={`text-[13px] ${(item.last_used_at) ? "text-[#334155] dark:text-[#cbd5e1]" : "text-[#94a3b8]"}`} 
                              >
                                {item.last_used_at
                                  ? formatDate(item.last_used_at)
                                  : 'Never used'}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="text-right">
                              <button
                                type="button"
                                onClick={() => setKeyToDelete(item)}
                                title={`Revoke ${item.name}`}
                                className="border-0 bg-transparent text-[#94a3b8] cursor-pointer p-1.5 rounded-[6px] transition-colors duration-150" 
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.color = '#ef4444'
                                  e.currentTarget.style.backgroundColor = '#fee2e2'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.color = '#94a3b8'
                                  e.currentTarget.style.backgroundColor = 'transparent'
                                }}
                                aria-label={`Revoke API key ${item.name}`}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Mobile View */}
            {!isLoading && filteredKeys.length > 0 && (
              <div className="mobile-data-cards">
                {paginatedKeys.map((item) => {
                  const isWrite = item.access.toLowerCase() === 'write'
                  const expired = isKeyExpired(item.expires_at)
                  return (
                    <article className="mobile-data-card" key={item.id}>
                      <div className="mobile-card-top">
                        <div>
                          <b>{item.name}</b>
                          <small className="font-mono">
                            {item.prefix}••••••••
                          </small>
                        </div>
                        <span
                          className={`py-0.5 px-2 rounded-[6px] text-[11px] font-semibold ${(isWrite) ? "bg-[#eef2ff] dark:bg-[rgba(59,130,246,0.15)]" : "bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)]"} ${(isWrite) ? "text-[#4338ca]" : "text-[#15803d] dark:text-[#6ee7b7]"}`} 
                        >
                          {isWrite ? 'Read & Write' : 'Read only'}
                        </span>
                      </div>
                      <div className="mobile-card-meta">
                        <span>
                          Expires:{' '}
                          {expired
                            ? 'Expired'
                            : item.expires_at
                            ? formatDate(item.expires_at)
                            : 'Never'}
                        </span>
                        <span>Created: {formatDate(item.created_at)}</span>
                      </div>
                      <button
                        type="button"
                        className="mobile-card-action text-[#dc2626]"
                        
                        onClick={() => setKeyToDelete(item)}
                      >
                        <Trash2 size={13} className="mr-[5px]" /> Revoke key
                      </button>
                    </article>
                  )
                })}
              </div>
            )}

            {/* Table Pagination (Previous format) */}
            {!isLoading && filteredKeys.length > 0 && (
              <TablePagination
                pageIndex={pageIndex}
                pageSize={pageSize}
                totalItems={filteredKeys.length}
                pageSizeOptions={[6, 12, 24]}
                onPageChange={(page) => setPageIndex(page)}
                onPageSizeChange={(size) => {
                  setPageSize(size)
                  setPageIndex(0)
                }}
              />
            )}
          </section>

          {/* Security Best Practice Callout */}
          <section className="inline-callout mt-6" >
            <ShieldCheck size={18} />
            <div>
              <b>Keep credentials secure &amp; private</b>
              <p>
                API keys carry full authentication privileges. Never check keys into
                Git repositories or expose them in client-side applications. Use backend
                environment variables (<code>NANOMAILER_API_KEY</code>).
              </p>
            </div>
            <button
              type="button"
              className="text-link bg-transparent border-0 cursor-pointer inline-flex items-center gap-[5px] text-[#176ce6] font-[650]"
              onClick={() => handleTabChange('quickstart')}
              
            >
              <span>Explore Quick start</span>
              <ArrowRight size={14} />
            </button>
          </section>
        </>
      )}

      {/* ======================================================== */}
      {/* TAB 2: SMTP RELAY VIEW (Reference image 1 design)        */}
      {/* ======================================================== */}
      {activeTab === 'smtp' && (
        <section className="smtp-coming-soon-card">
          <div className="smtp-coming-soon-inner">
            <div className="smtp-coming-soon-icon">
              <Server size={24} />
            </div>
            <span className="smtp-coming-soon-badge">
              <Clock size={12} />
              <span>Coming Soon</span>
            </span>
            <h2 className="smtp-coming-soon-title">SMTP Relay is Coming Soon</h2>
            <p className="smtp-coming-soon-desc">
              Dedicated SMTP relay credentials for WordPress, WHMCS, Laravel, and third-party mail
              clients are currently in final preparation. In the meantime, you can send emails using
              our REST API.
            </p>
            <div className="smtp-coming-soon-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() => handleTabChange('keys')}
              >
                <Key size={14} />
                <span>Manage API Keys</span>
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => handleTabChange('quickstart')}
              >
                <span>View Quick Start</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/*
          Card Header
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '24px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}
            >
              <Server size={20} />
            </div>
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '20px',
                  fontWeight: 650,
                  color: '#0f172a',
                  letterSpacing: '-0.02em',
                }}
              >
                SMTP credentials
              </h2>
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: '14px',
                  color: '#64748b',
                  lineHeight: 1.5,
                }}
              >
                Use these in WordPress, WHMCS, Laravel or any app that speaks SMTP.
              </p>
            </div>
          </div>

          Credentials Display Fields
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            Field 1: Host
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#475569',
                  marginBottom: '6px',
                }}
              >
                Host
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 16px',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <code
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '14px',
                    color: '#0f172a',
                    fontWeight: 500,
                  }}
                >
                  smtp.mailer.nanomailer.com
                </code>
                <button
                  type="button"
                  onClick={() =>
                    copyTextToClipboard('smtp.mailer.nanomailer.com', 'Host')
                  }
                  title="Copy host"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: copiedSmtpField === 'Host' ? '#10b981' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 500,
                  }}
                >
                  {copiedSmtpField === 'Host' ? (
                    <>
                      <Check size={16} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <Copy size={16} />
                  )}
                </button>
              </div>
            </div>

            Field 2: Port
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#475569',
                  marginBottom: '6px',
                }}
              >
                Port
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 16px',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <code
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '14px',
                    color: '#0f172a',
                    fontWeight: 500,
                  }}
                >
                  587 (STARTTLS), 465 (SSL) or 2525
                </code>
                <button
                  type="button"
                  onClick={() =>
                    copyTextToClipboard('587', 'Port 587')
                  }
                  title="Copy default port 587"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: copiedSmtpField === 'Port 587' ? '#10b981' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 500,
                  }}
                >
                  {copiedSmtpField === 'Port 587' ? (
                    <>
                      <Check size={16} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <Copy size={16} />
                  )}
                </button>
              </div>
            </div>

            Field 3: Username
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#475569',
                  marginBottom: '6px',
                }}
              >
                Username
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 16px',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <code
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '14px',
                    color: '#0f172a',
                    fontWeight: 500,
                  }}
                >
                  apikey
                </code>
                <button
                  type="button"
                  onClick={() => copyTextToClipboard('apikey', 'Username')}
                  title="Copy username"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: copiedSmtpField === 'Username' ? '#10b981' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 500,
                  }}
                >
                  {copiedSmtpField === 'Username' ? (
                    <>
                      <Check size={16} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <Copy size={16} />
                  )}
                </button>
              </div>
            </div>

            Field 4: Password
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#475569',
                  marginBottom: '6px',
                }}
              >
                Password
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 16px',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <span
                  style={{
                    fontSize: '13.5px',
                    color: '#475569',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Lock size={14} style={{ color: '#2563eb' }} />
                  <span>Any API key with read &amp; write access</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenCreateModal('write')}
                  style={{
                    border: 'none',
                    backgroundColor: '#e0e7ff',
                    color: '#3730a3',
                    fontWeight: 600,
                    fontSize: '12px',
                    padding: '5px 10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Plus size={13} />
                  <span>Create key</span>
                </button>
              </div>
            </div>
          </div>

          Integration Guide Footer
          <div
            style={{
              marginTop: '26px',
              paddingTop: '20px',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
              color: '#64748b',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={17} style={{ color: '#10b981' }} />
              <span>TLS/STARTTLS encryption is enforced on all SMTP connections.</span>
            </div>
            <button
              type="button"
              className="text-link"
              onClick={() => handleTabChange('quickstart')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>View code examples</span>
              <ArrowRight size={13} />
            </button>
          </div>
          */}
        </section>
      )}

      {/* ======================================================== */}
      {/* TAB 3: QUICK START VIEW (Reference image 2 design)       */}
      {/* ======================================================== */}
      {activeTab === 'quickstart' && (
        <section
          className="max-w-[920px] bg-[#ffffff] dark:bg-[#111827] rounded-[14px] border border-solid border-[#e2e8f0] dark:border-[#475569] shadow-[0_2px_10px_rgba(15,_23,_42,_0.03)] py-7 px-8"
        >
          {/* Header */}
          <div className="mb-5">
            <h2
              className="m-0 text-[20px] font-[650] text-[#0f172a] dark:text-[#f8fafc] tracking-[-0.02em]"
            >
              Send your first email
            </h2>
            <p
              className="mt-1 mx-0 mb-0 text-[14px] text-[#64748b] dark:text-[#94a3b8]"
            >
              Create a key with read &amp; write access, then set API_URL and MAILER_API_KEY.
            </p>
          </div>

          {/* Language Selector Sub-tabs (with underline indicator matching image) */}
          <div
            className="flex gap-6 border-b border-b-[#e2e8f0] dark:border-b-[#475569] mb-4"
          >
            {(['cURL', 'Node.js', 'Python'] as CodeLanguage[]).map((lang) => {
              const isActive = activeCodeLang === lang
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setActiveCodeLang(lang)}
                  className={`pt-2 px-1 pb-2.5 border-0 bg-transparent text-[14px] font-[650] cursor-pointer transition-all duration-150 ${(isActive) ? "text-[#0f172a] dark:text-[#f8fafc]" : "text-[#64748b] dark:text-[#94a3b8]"} ${(isActive) ? "border-b-[2.5px] border-b-[#0f172a]" : "border-b-[2.5px] border-b-[transparent]"}`} 
                >
                  {lang}
                </button>
              )
            })}
          </div>

          {/* Dark Code Block Container */}
          <div
            className="relative bg-[#090d16] rounded-[12px] py-5 px-6 border border-solid border-[#1e293b] shadow-[inset_0_1px_1px_rgba(255,_255,_255,_0.05)]"
          >
            {/* Top Right Copy Code Button */}
            <button
              type="button"
              onClick={handleCopyCodeSnippet}
              title={`Copy ${activeCodeLang} code snippet`}
              className={`absolute top-4 right-4 border border-solid border-[#1e293b] bg-[#131b2c] rounded-[8px] py-1.5 px-2.5 text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5 transition-all duration-150 ${(copiedCode) ? "text-[#10b981]" : "text-[#94a3b8]"}`} 
            >
              {copiedCode ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedCode ? 'Copied!' : 'Copy'}</span>
            </button>

            {/* Code Pre & Code element */}
            <pre
              className="m-0 overflow-x-auto font-mono text-[13.5px] leading-[1.7] text-[#e2e8f0] pr-[60px]"
            >
              <code>{codeSnippets[activeCodeLang]}</code>
            </pre>
          </div>

          {/* Helper Callout below code */}
          <div
            className="mt-[22px] py-3.5 px-[18px] rounded-[10px] bg-[#f8fafc] dark:bg-[#0f172a] border border-solid border-[#e2e8f0] dark:border-[#475569] flex items-center justify-between gap-4 flex-wrap"
          >
            <div className="flex items-center gap-2.5">
              <Key size={16} className="text-[#2563eb]" />
              <span className="text-[13px] text-[#475569] dark:text-[#cbd5e1]">
                Need a new API key? Create a key with <strong>Read &amp; write</strong> access.
              </span>
            </div>
            <button
              type="button"
              className="button button-primary h-8 text-[12.5px] py-0 px-3"
              
              onClick={() => handleOpenCreateModal('write')}
            >
              <Plus size={13} />
              <span>Generate API key</span>
            </button>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* MULTI-STEP API KEY CREATION MODAL                       */}
      {/* Step 1: Configuration Form                               */}
      {/* Step 2: Show Secret Key & Copy (From POST API response) */}
      {/* ======================================================== */}
      {isCreateOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !createApiKeyMutation.isPending) {
              handleCloseCreateModal()
            }
          }}
        >
          <section
            className="action-dialog w-[min(500px,_100%)] pt-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-api-key-modal-title"
            
          >
            {/* Modal Close Button (Positioned comfortably above stepper text) */}
            <button
              type="button"
              className="dialog-close top-2.5 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={createApiKeyMutation.isPending}
              onClick={handleCloseCreateModal}
              
            >
              <X size={18} />
            </button>

            {/* Stepper Progress Bar */}
            <div
              className="flex items-center gap-2 mb-[18px] pb-3.5 pr-9 border-b border-b-[#f1f5f9]"
            >
              {/* Step 1 Pill */}
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-[22px] h-[22px] rounded-full text-[#ffffff] grid place-items-center text-[11px] font-bold ${(createStep === 2) ? "bg-[#10b981]" : "bg-[#176ef5]"}`} 
                >
                  {createStep === 2 ? <Check size={12} /> : '1'}
                </span>
                <span
                  className={`text-[12.5px] font-[650] ${(createStep === 1) ? "text-[#0f172a] dark:text-[#f8fafc]" : "text-[#64748b] dark:text-[#94a3b8]"}`} 
                >
                  Configure Key
                </span>
              </div>

              {/* Connecting Line */}
              <div
                className={`flex-1 h-0.5 rounded-[2px] transition-colors duration-150 ${(createStep === 2) ? "bg-[#10b981]" : "bg-[#e2e8f0] dark:bg-[#1e293b]"}`} 
              />

              {/* Step 2 Pill */}
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-[22px] h-[22px] rounded-full grid place-items-center text-[11px] font-bold transition-all duration-150 ${(createStep === 2) ? "bg-[#176ef5]" : "bg-[#e2e8f0] dark:bg-[#1e293b]"} ${(createStep === 2) ? "text-[#ffffff]" : "text-[#64748b] dark:text-[#94a3b8]"}`} 
                >
                  2
                </span>
                <span
                  className={`text-[12.5px] font-[650] ${(createStep === 2) ? "text-[#0f172a] dark:text-[#f8fafc]" : "text-[#94a3b8]"}`} 
                >
                  Save Secret Key
                </span>
              </div>
            </div>

            {/* STEP 1: CONFIGURATION FORM */}
            {createStep === 1 && (
              <>
                <div className="dialog-icon">
                  <Key size={19} />
                </div>
                <div className="eyebrow">DEVELOPER TOOLS</div>
                <h2 id="create-api-key-modal-title">Create an API key</h2>
                <p>
                  Generate a secret API key to authenticate requests with the NanoMailer REST API.
                </p>

                {/* Error Banner */}
                {formError && (
                  <div
                    className="mb-3.5 py-2.5 px-3.5 rounded-[8px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#b91c1c] dark:text-[#fca5a5] text-[13px] flex items-center gap-2"
                  >
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleCreateSubmit} className="dialog-form">
                  {/* Field 1: Key Name */}
                  <label>
                    <span className="inline-flex items-center gap-1">
                      <span>Key Name</span>
                      <span className="text-[#ef4444] font-bold">*</span>
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Production Webhook Backend"
                      value={keyName}
                      maxLength={100}
                      autoFocus
                      required
                      disabled={createApiKeyMutation.isPending}
                      onChange={(e) => {
                        setKeyName(e.target.value)
                        if (formError) setFormError(null)
                      }}
                    />
                    <small className="text-[#94a3b8] text-[11.5px] mt-0.5">
                      A recognizable label for identifying where this key is used.
                    </small>
                  </label>

                  {/* Field 2: Access Level (Read only & Read and Write) */}
                  <label className="mt-1">
                    <span className="inline-flex items-center gap-1">
                      <span>Access Level</span>
                      <span className="text-[#ef4444] font-bold">*</span>
                    </span>
                    <div
                      className="grid grid-cols-[1fr_1fr] gap-2.5 mt-1"
                    >
                      <button
                        type="button"
                        onClick={() => setKeyAccess('read')}
                        disabled={createApiKeyMutation.isPending}
                        className={`py-2.5 px-3 rounded-[8px] cursor-pointer text-left flex flex-col gap-[3px] transition-all duration-150 ${(keyAccess === 'read') ? "bg-[#f0f6ff]" : "bg-[#ffffff] dark:bg-[#111827]"} ${(keyAccess === 'read') ? "text-[#0f172a] dark:text-[#f8fafc]" : "text-[#64748b] dark:text-[#94a3b8]"}`} style={{ border: `1.5px solid ${keyAccess === 'read' ? '#176ef5' : '#e2e8f0'}` }}
                      >
                        <div className="flex items-center gap-1.5 font-[650] text-[13px]">
                          <Lock size={14} className={(keyAccess === 'read') ? "text-[#176ef5]" : "text-[#94a3b8]"} />
                          <span>Read only</span>
                        </div>
                        <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                          View logs &amp; records
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setKeyAccess('write')}
                        disabled={createApiKeyMutation.isPending}
                        className={`py-2.5 px-3 rounded-[8px] cursor-pointer text-left flex flex-col gap-[3px] transition-all duration-150 ${(keyAccess === 'write') ? "bg-[#f0f6ff]" : "bg-[#ffffff] dark:bg-[#111827]"} ${(keyAccess === 'write') ? "text-[#0f172a] dark:text-[#f8fafc]" : "text-[#64748b] dark:text-[#94a3b8]"}`} style={{ border: `1.5px solid ${keyAccess === 'write' ? '#176ef5' : '#e2e8f0'}` }}
                      >
                        <div className="flex items-center gap-1.5 font-[650] text-[13px]">
                          <ShieldCheck size={14} className={(keyAccess === 'write') ? "text-[#176ef5]" : "text-[#94a3b8]"} />
                          <span>Read and Write</span>
                        </div>
                        <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                          Send emails &amp; modify
                        </span>
                      </button>
                    </div>
                  </label>

                  {/* Field 3: Expires After (4 options: 30 days, 90 days, 1 year, Never) */}
                  <label className="mt-1.5">
                    <span className="inline-flex items-center">
                      <span>Expires After</span>
                    </span>
                    <select
                      value={keyExpiry}
                      disabled={createApiKeyMutation.isPending}
                      onChange={(e) => setKeyExpiry(e.target.value as ExpiryOption)}
                      className="h-[38px] py-0 px-2.5 border border-solid border-[#e0e6ed] dark:border-[#475569] rounded-[7px] text-[#40526a] dark:text-[#cbd5e1] text-[13.5px] bg-[#fff] dark:bg-[#111827] mt-1"
                    >
                      <option value="30d">30 days</option>
                      <option value="90d">90 days</option>
                      <option value="1y">1 year</option>
                      <option value="never">Never</option>
                    </select>
                    <small className="text-[#94a3b8] text-[11.5px] mt-0.5">
                      Recommended: set an expiration policy for automated key rotation.
                    </small>
                  </label>

                  {/* Form Footer Buttons */}
                  <div
                    className="flex justify-end gap-2.5 mt-4"
                  >
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={createApiKeyMutation.isPending}
                      onClick={handleCloseCreateModal}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="button button-primary min-w-[135px]"
                      disabled={createApiKeyMutation.isPending || !keyName.trim()}
                      
                    >
                      {createApiKeyMutation.isPending ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Generating…</span>
                        </>
                      ) : (
                        <>
                          <Key size={14} />
                          <span>Generate API key</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* STEP 2: SECRET KEY REVEAL & COPY (INSIDE THE SAME MODAL) */}
            {createStep === 2 && createdKeyData && (
              <>
                <div
                  className="dialog-icon bg-[#ecfdf5] dark:bg-[rgba(16,185,129,0.14)] text-[#059669]"
                  
                >
                  <CheckCircle2 size={22} />
                </div>
                <div className="eyebrow text-[#059669]" >
                  STEP 2 OF 2 · SAVE YOUR API KEY
                </div>
                <h2 id="create-api-key-modal-title">API key generated</h2>
                <p>
                  Copy and store your secret key now. For your security, this key cannot be shown
                  again.
                </p>

                {/* Important Security Warning */}
                <div
                  className="py-3 px-3.5 rounded-[8px] bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] border border-solid border-[#fde68a] dark:border-[rgba(245,158,11,0.35)] text-[#92400e] dark:text-[#fbbf24] text-[13px] flex items-start gap-2.5 mb-4 leading-[1.5]"
                >
                  <AlertTriangle
                    size={17}
                    className="shrink-0 mt-0.5 text-[#d97706]"
                  />
                  <div>
                    <strong>Important:</strong> Store this key in a secure location. Once you close this window, the raw key will never be visible again (in the API key table, only the prefix is shown).
                  </div>
                </div>

                {/* Raw Secret Key Display Box */}
                <div
                  className="relative flex items-center bg-[#0f172a] rounded-[9px] py-2.5 px-3.5 border border-solid border-[#1e293b] gap-2.5 mb-[18px]"
                >
                  <code
                    className="flex-1 font-mono text-[13px] text-[#f8fafc] break-all tracking-[0.04em]"
                  >
                    {showKeySecret
                      ? createdKeyData.key
                      : `${createdKeyData.key.slice(0, 8)}${'•'.repeat(Math.max(16, createdKeyData.key.length - 12))}${createdKeyData.key.slice(-4)}`}
                  </code>

                  {/* Show/Hide Secret Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowKeySecret(!showKeySecret)}
                    title={showKeySecret ? 'Hide secret key' : 'Show secret key'}
                    className="border-0 bg-[#1e293b] text-[#94a3b8] rounded-[6px] p-[7px] cursor-pointer grid place-items-center"
                  >
                    {showKeySecret ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>

                  {/* Copy Key Button */}
                  <button
                    type="button"
                    onClick={() => copyRawKey(createdKeyData.key)}
                    className={`inline-flex items-center gap-1.5 py-[7px] px-3 rounded-[6px] border-0 text-[#ffffff] text-[12.5px] font-semibold cursor-pointer shrink-0 transition-colors duration-150 ${(copiedKey) ? "bg-[#10b981]" : "bg-[#2563eb]"}`} 
                  >
                    {copiedKey ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedKey ? 'Copied!' : 'Copy Key'}</span>
                  </button>
                </div>

                {/* Key Summary Details */}
                <div
                  className="bg-[#f8fafc] dark:bg-[#0f172a] rounded-[8px] py-3 px-3.5 text-[12.5px] text-[#475569] dark:text-[#cbd5e1] flex flex-col gap-2 mb-5 border border-solid border-[#e2e8f0] dark:border-[#475569]"
                >
                  <div className="flex justify-between">
                    <span>Key name</span>
                    <strong className="text-[#0f172a] dark:text-[#f8fafc]">{createdKeyData.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Access permissions</span>
                    <span
                      className={`font-semibold ${(createdKeyData.access === 'write') ? "text-[#4338ca]" : "text-[#15803d] dark:text-[#6ee7b7]"}`} 
                    >
                      {createdKeyData.access === 'write' ? 'Read and Write' : 'Read only'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Key prefix</span>
                    <code className="font-mono text-[#0f172a] dark:text-[#f8fafc]">
                      {createdKeyData.prefix}
                    </code>
                  </div>
                  <div className="flex justify-between">
                    <span>Expires on</span>
                    <span>{createdKeyData.expires_at ? formatDate(createdKeyData.expires_at) : 'Never'}</span>
                  </div>
                </div>

                {/* Done Button */}
                <button
                  type="button"
                  className="button button-primary w-full h-[38px] text-[14px]"
                  
                  onClick={handleCloseCreateModal}
                >
                  <Check size={15} />
                  <span>I have saved my API key</span>
                </button>
              </>
            )}
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* CONFIRM REVOKE / DELETE MODAL                            */}
      {/* ======================================================== */}
      {keyToDelete && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteApiKeyMutation.isPending) {
              setKeyToDelete(null)
            }
          }}
        >
          <section
            className="action-dialog w-[min(440px,_100%)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="revoke-key-modal-title"
            
          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              disabled={deleteApiKeyMutation.isPending}
              onClick={() => setKeyToDelete(null)}
            >
              <X size={18} />
            </button>

            <div
              className="dialog-icon bg-[#fee2e2] dark:bg-[rgba(239,68,68,0.14)] text-[#dc2626]"
              
            >
              <Trash2 size={20} />
            </div>
            <div className="eyebrow text-[#dc2626]" >
              REVOKE CREDENTIAL
            </div>
            <h2 id="revoke-key-modal-title">Revoke API key?</h2>
            <p className="mb-3.5">
              Are you sure you want to revoke <strong>&ldquo;{keyToDelete.name}&rdquo;</strong>?
            </p>

            <div
              className="p-3 rounded-[8px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#991b1b] dark:text-[#fca5a5] text-[13px] leading-[1.5] mb-5"
            >
              Any script, service, or server using this key will immediately receive <code>401 Unauthorized</code> errors and will be unable to send email or query the API. This action cannot be undone.
            </div>

            <div
              className="flex justify-end gap-2.5"
            >
              <button
                type="button"
                className="button button-secondary"
                disabled={deleteApiKeyMutation.isPending}
                onClick={() => setKeyToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger min-w-[120px]"
                
                disabled={deleteApiKeyMutation.isPending}
                onClick={handleConfirmDelete}
              >
                {deleteApiKeyMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Revoking…</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    <span>Revoke key</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
