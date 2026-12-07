'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FloatingRowActionMenu,
  RowActionDivider,
  RowActionMenuItem,
} from '@/components/floating-row-action-menu'
import { StatusBadge } from '@/components/status-badge'
import { CardsGridSkeleton, TableSkeleton } from '@/components/skeleton-loader'
import { TablePagination } from '@/components/table-pagination'
import { formatApiErrorMessage } from '@/lib/api-client'
import type { ContactItem, ImportContactsResult } from '@/lib/api/contacts'
import {
  useContactQuery,
  useContactsQuery,
  useContactTagsQuery,
  useCreateContactMutation,
  useDeleteContactMutation,
  useImportContactsMutation,
  usePatchContactMutation,
} from '@/lib/hooks/use-contacts-query'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  FileSpreadsheet,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from '@/components/solar-icons'

import { ContactTagsPanel } from '@/components/contacts/contact-tags-panel'
import {
  type AttributePair,
  type ContactTab,
  type ContactsManagementProps,
  attributesToPairs,
  pairsToAttributes,
  safeRenderText,
} from '@/components/contacts/contacts-helpers'

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleString('en-US', {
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

/* =========================================================================
   TAG MULTI-SELECT & CREATOR COMBOBOX
   ========================================================================= */
function TagMultiSelectInput({
  availableTags,
  selectedTags,
  onChange,
  disabled = false,
  label = 'Tags',
  placeholder = 'Select or type a tag…',
}: {
  availableTags: string[]
  selectedTags: string[]
  onChange: (tags: string[]) => void
  disabled?: boolean
  label?: string
  placeholder?: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const allKnownTags = useMemo(() => {
    const set = new Set<string>(availableTags)
    selectedTags.forEach((t) => set.add(t))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [availableTags, selectedTags])

  const filteredTags = useMemo(() => {
    const q = tagInput.toLowerCase().trim()
    if (!q) return allKnownTags
    return allKnownTags.filter((t) => t.toLowerCase().includes(q))
  }, [allKnownTags, tagInput])

  const canCreateNew = useMemo(() => {
    const q = tagInput.trim()
    if (!q) return false
    return !allKnownTags.some((t) => t.toLowerCase() === q.toLowerCase())
  }, [allKnownTags, tagInput])

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const toggleTag = (tag: string) => {
    if (disabled) return
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag))
    } else {
      onChange([...selectedTags, tag])
    }
  }

  const addNewTag = (raw: string) => {
    if (disabled) return
    const clean = raw.trim()
    if (!clean) return
    if (!selectedTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      onChange([...selectedTags, clean])
    }
    setTagInput('')
  }

  const removeTag = (tag: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (disabled) return
    onChange(selectedTags.filter((t) => t !== tag))
  }

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col gap-1.5 w-full"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-[650] text-[#4b5d73] dark:text-[#cbd5e1]">{label}</span>
        {selectedTags.length > 0 && (
          <span
            className="text-[11.5px] font-semibold text-[#1d4ed8] dark:text-[#93c5fd] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] py-[1px] px-2 rounded-full border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)]"
          >
            {selectedTags.length} selected
          </span>
        )}
      </div>

      <div
        tabIndex={disabled ? -1 : 0}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            if (!disabled) setIsOpen((prev) => !prev)
          }
        }}
        className={`min-h-[42px] py-1.5 px-3 rounded-[8px] flex items-center justify-between gap-2 w-full ${(isOpen) ? "border border-solid border-[#2563eb]" : "border border-solid border-[#cbd5e1] dark:border-[#475569]"} ${(isOpen) ? "shadow-[0_0_0_3px_rgba(37,_99,_235,_0.14)]" : "shadow-none"} ${(disabled) ? "bg-[#f8fafc] dark:bg-[#0f172a]" : "bg-[#ffffff] dark:bg-[#111827]"} ${(disabled) ? "cursor-not-allowed" : "cursor-pointer"}`} style={{ boxSizing: 'border-box' }}
      >
        <div className="flex flex-wrap gap-1.5 items-center flex-1">
          {selectedTags.length === 0 ? (
            <span className="text-[#94a3b8] text-[13.5px]">{placeholder}</span>
          ) : (
            selectedTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-[5px] py-0.5 px-2 rounded-[6px] text-[12px] font-semibold bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#1d4ed8] dark:text-[#93c5fd] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)]"
              >
                <Tag size={11} />
                <span>{tag}</span>
                {!disabled && (
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={(e) => removeTag(tag, e)}
                    className="bg-transparent border-0 p-0 inline-flex text-[#3b82f6] cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </span>
            ))
          )}
        </div>
        <ChevronDown
          size={15}
          className="text-[#64748b] dark:text-[#94a3b8] shrink-0 transition-all duration-150" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </div>

      {isOpen && (
        <div
          className="absolute top-[calc(100%_+_4px)] left-0 right-0 z-[50] bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#cbd5e1] dark:border-[#475569] rounded-[10px] shadow-[0_10px_28px_rgba(15,_23,_42,_0.14)] overflow-hidden"
        >
          <div className="p-2 border-b border-b-[#f1f5f9] flex gap-1.5">
            <input
              type="text"
              placeholder="Search or create new tag…"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (tagInput.trim()) addNewTag(tagInput)
                }
              }}
              autoFocus
              className="flex-1 py-1.5 px-2.5 text-[13px] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[6px]" style={{ outline: 'none' }}
            />
            {canCreateNew && (
              <button
                type="button"
                onClick={() => addNewTag(tagInput)}
                className="py-1.5 px-2.5 text-[12px] font-semibold bg-[#2563eb] text-[#ffffff] border-0 rounded-[6px] cursor-pointer whitespace-nowrap"
              >
                + Add
              </button>
            )}
          </div>

          <div className="max-h-[180px] overflow-y-auto p-1">
            {filteredTags.length === 0 && !canCreateNew ? (
              <div className="p-3 text-center text-[12.5px] text-[#94a3b8]">
                Type a tag name and press Enter to add
              </div>
            ) : (
              filteredTags.map((tag) => {
                const checked = selectedTags.includes(tag)
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`w-full flex items-center justify-between py-[7px] px-2.5 rounded-[6px] border-0 text-[13px] cursor-pointer text-left ${(checked) ? "bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)]" : "bg-transparent"} ${(checked) ? "text-[#1d4ed8] dark:text-[#93c5fd]" : "text-[#334155] dark:text-[#cbd5e1]"} ${(checked) ? "font-semibold" : "font-medium"}`} 
                  >
                    <span className="flex items-center gap-[7px]">
                      <Tag size={13} />
                      <span>{tag}</span>
                    </span>
                    {checked && <Check size={14} />}
                  </button>
                )
              })
            )}
          </div>

          <div
            className="py-1.5 px-2.5 border-t border-t-[#f1f5f9] bg-[#f8fafc] dark:bg-[#0f172a] flex justify-between items-center"
          >
            <button
              type="button"
              onClick={() => onChange([])}
              className="bg-transparent border-0 text-[12px] text-[#64748b] dark:text-[#94a3b8] cursor-pointer"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="py-[3px] px-2.5 rounded-[5px] text-[12px] font-semibold text-[#ffffff] bg-[#2563eb] border-0 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* =========================================================================
   CUSTOM ATTRIBUTES KEY-VALUE EDITOR
   ========================================================================= */
function AttributesKeyValueEditor({
  pairs,
  onChange,
  disabled = false,
}: {
  pairs: AttributePair[]
  onChange: (pairs: AttributePair[]) => void
  disabled?: boolean
}) {
  const handleAddRow = () => {
    if (disabled) return
    onChange([
      ...pairs,
      { id: `attr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, key: '', value: '' },
    ])
  }

  const handleUpdateRow = (id: string, field: 'key' | 'value', val: string) => {
    if (disabled) return
    onChange(pairs.map((p) => (p.id === id ? { ...p, [field]: val } : p)))
  }

  const handleRemoveRow = (id: string) => {
    if (disabled) return
    onChange(pairs.filter((p) => p.id !== id))
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '13px', fontWeight: 650, color: '#4b5d73' }}>
          Custom Attributes (JSON)
        </span>
        <button
          type="button"
          onClick={handleAddRow}
          disabled={disabled}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 9px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#2563eb',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '6px',
            cursor: disabled ? 'not-allowed' : 'pointer',
          }}
        >
          <Plus size={12} /> Add attribute
        </button>
      </div> */}

      {/* {pairs.length === 0 ? (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            backgroundColor: '#f8fafc',
            fontSize: '12.5px',
            color: '#64748b',
            textAlign: 'center',
          }}
        >
          No custom attributes yet (e.g. <code>plan: pro</code>, <code>company: Acme</code>).
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {pairs.map((pair) => (
            <div key={pair.id} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Key (e.g. plan)"
                value={pair.key}
                onChange={(e) => handleUpdateRow(pair.id, 'key', e.target.value)}
                disabled={disabled}
                style={{ flex: 1, minWidth: 0 }}
              />
              <input
                type="text"
                placeholder="Value (e.g. pro)"
                value={pair.value}
                onChange={(e) => handleUpdateRow(pair.id, 'value', e.target.value)}
                disabled={disabled}
                style={{ flex: 1, minWidth: 0 }}
              />
              <button
                type="button"
                onClick={() => handleRemoveRow(pair.id)}
                disabled={disabled}
                aria-label="Remove attribute"
                style={{
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#ffffff',
                  color: '#ef4444',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )} */}
    </div>
  )
}

/* =========================================================================
   MAIN CONTACTS MANAGEMENT COMPONENT
   ========================================================================= */
export function ContactsManagement({ route = 'contacts', onAction }: ContactsManagementProps) {
  const getInitialTab = (r: string): ContactTab => {
    if (r.includes('tag') || r.includes('list')) return 'tags'
    return 'contacts'
  }

  const [activeTab, setActiveTab] = useState<ContactTab>(getInitialTab(route))

  // Server-side filters & pagination for contacts
  const [contactSearchInput, setContactSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All statuses')
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  // Tags tab search
  const [tagSearch, setTagSearch] = useState('')

  // Modals state
  const [createContactOpen, setCreateContactOpen] = useState(false)
  const [editContactTarget, setEditContactTarget] = useState<ContactItem | null>(null)
  const [deleteContactTarget, setDeleteContactTarget] = useState<ContactItem | null>(null)
  const [viewContactId, setViewContactId] = useState<string | null>(null)
  const [viewContactSnapshot, setViewContactSnapshot] = useState<ContactItem | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  // Row action menu
  const [expandedContactId, setExpandedContactId] = useState<string | null>(null)
  const [menuAnchorRect, setMenuAnchorRect] = useState<DOMRect | null>(null)

  // Contact Add / Edit Form state
  const [contactEmail, setContactEmail] = useState('')
  const [contactFirstName, setContactFirstName] = useState('')
  const [contactLastName, setContactLastName] = useState('')
  const [contactStatus, setContactStatus] = useState<string>('subscribed')
  const [contactSelectedTags, setContactSelectedTags] = useState<string[]>([])
  const [contactAttrPairs, setContactAttrPairs] = useState<AttributePair[]>([])
  const [contactFormError, setContactFormError] = useState<string | null>(null)

  // Import CSV Form state
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importTags, setImportTags] = useState<string[]>([])
  const [importError, setImportError] = useState<string | null>(null)
  const [importResult, setImportResult] = useState<ImportContactsResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(contactSearchInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [contactSearchInput])

  // Sync tab when route changes
  useEffect(() => {
    setActiveTab(getInitialTab(route))
  }, [route])

  // Check URL query param (?tag= or ?list=)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const tagParam = params.get('tag') || params.get('list')
      if (tagParam) {
        setSelectedTagFilter(tagParam)
        setActiveTab('contacts')
      }
    }
  }, [])

  // Close floating menu on outside click / Escape
  useEffect(() => {
    if (!expandedContactId) return
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      if (target.closest('.row-action-menu') || target.closest('.row-action-trigger')) return
      setExpandedContactId(null)
      setMenuAnchorRect(null)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedContactId(null)
        setMenuAnchorRect(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [expandedContactId])

  // Queries
  const {
    data: contactsResponse,
    isLoading: contactsLoading,
    isFetching: contactsFetching,
    refetch: refetchContacts,
  } = useContactsQuery({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    status: selectedStatus !== 'All statuses' ? selectedStatus : undefined,
    tags: selectedTagFilter || undefined,
  })

  const {
    data: tagsResponse,
    isLoading: tagsLoading,
    isFetching: tagsFetching,
    refetch: refetchTags,
  } = useContactTagsQuery()

  const {
    data: contactDetailResponse,
    isLoading: contactDetailLoading,
  } = useContactQuery(viewContactId)

  // Mutations
  const createContactMutation = useCreateContactMutation()
  const patchContactMutation = usePatchContactMutation()
  const deleteContactMutation = useDeleteContactMutation()
  const importContactsMutation = useImportContactsMutation()

  // Derived data from paginated Postman response
  const paginatedData = contactsResponse?.data
  const contactsList: ContactItem[] = useMemo(() => {
    if (Array.isArray(paginatedData?.items)) return paginatedData.items
    if (Array.isArray(paginatedData as unknown)) return paginatedData as unknown as ContactItem[]
    return []
  }, [paginatedData])

  const totalContacts = typeof paginatedData?.total === 'number' ? paginatedData.total : contactsList.length
  const totalPages = typeof paginatedData?.total_pages === 'number' ? paginatedData.total_pages : 1

  const availableTags: string[] = useMemo(() => {
    return Array.isArray(tagsResponse?.data) ? tagsResponse.data : []
  }, [tagsResponse])

  const filteredTags = useMemo(() => {
    const q = tagSearch.toLowerCase().trim()
    if (!q) return availableTags
    return availableTags.filter((t) => t.toLowerCase().includes(q))
  }, [availableTags, tagSearch])

  const activeContactDetail = contactDetailResponse?.data || viewContactSnapshot

  // Tab switcher
  const handleTabChange = (tab: ContactTab) => {
    setActiveTab(tab)
    setExpandedContactId(null)
    setMenuAnchorRect(null)
    const targetUrl = tab === 'tags' ? '/app/contacts/lists' : '/app/contacts'
    window.history.pushState(null, '', targetUrl)
  }

  // Filter by tag
  const handleSelectTagFilter = (tag: string) => {
    setSelectedTagFilter(tag)
    setPage(1)
    setActiveTab('contacts')
    window.history.pushState(null, '', `/app/contacts?tag=${encodeURIComponent(tag)}`)
    onAction(`Filtered contacts by tag “${tag}”.`)
  }

  const handleClearTagFilter = () => {
    setSelectedTagFilter('')
    setPage(1)
    window.history.pushState(null, '', '/app/contacts')
  }

  // Open Add Contact Modal
  const handleOpenCreateContact = () => {
    setContactEmail('')
    setContactFirstName('')
    setContactLastName('')
    setContactStatus('subscribed')
    setContactSelectedTags(selectedTagFilter ? [selectedTagFilter] : [])
    setContactAttrPairs([])
    setContactFormError(null)
    setCreateContactOpen(true)
  }

  const handleSubmitCreateContact = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactEmail.trim()) {
      setContactFormError('Email address is required.')
      return
    }

    setContactFormError(null)
    const attrsObj = pairsToAttributes(contactAttrPairs)

    createContactMutation.mutate(
      {
        email: contactEmail.trim(),
        first_name: contactFirstName.trim() || undefined,
        last_name: contactLastName.trim() || undefined,
        attributes: Object.keys(attrsObj).length > 0 ? attrsObj : undefined,
        tags: contactSelectedTags.length > 0 ? contactSelectedTags : undefined,
      },
      {
        onSuccess: (res) => {
          setCreateContactOpen(false)
          const msg = res.message || `Contact “${res.data?.email || contactEmail}” added.`
          onAction(res.data?.is_blocked ? `warning:${msg}` : msg)
        },
        onError: (err) => {
          setContactFormError(formatApiErrorMessage(err))
        },
      }
    )
  }

  // Open Edit Contact Modal
  const handleOpenEditContact = (contact: ContactItem) => {
    setEditContactTarget(contact)
    setContactEmail(contact.email || '')
    setContactFirstName(contact.first_name || '')
    setContactLastName(contact.last_name || '')
    setContactStatus(contact.status || 'subscribed')
    setContactSelectedTags(Array.isArray(contact.tags) ? contact.tags : [])
    setContactAttrPairs(attributesToPairs(contact.attributes))
    setContactFormError(null)
    setExpandedContactId(null)
    setMenuAnchorRect(null)
  }

  const handleSubmitEditContact = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editContactTarget) return
    if (!contactEmail.trim()) {
      setContactFormError('Email address is required.')
      return
    }

    setContactFormError(null)
    const attrsObj = pairsToAttributes(contactAttrPairs)

    patchContactMutation.mutate(
      {
        contactId: editContactTarget.id,
        payload: {
          email: contactEmail.trim(),
          first_name: contactFirstName.trim(),
          last_name: contactLastName.trim(),
          status: contactStatus,
          tags: contactSelectedTags,
          attributes: attrsObj,
        },
      },
      {
        onSuccess: (res) => {
          setEditContactTarget(null)
          const msg = res.message || `Contact “${res.data?.email || contactEmail}” saved.`
          onAction(res.data?.is_blocked ? `warning:${msg}` : msg)
        },
        onError: (err) => {
          setContactFormError(formatApiErrorMessage(err))
        },
      }
    )
  }

  // Quick toggle subscription status
  const handleQuickToggleStatus = (contact: ContactItem) => {
    const nextStatus = contact.status === 'subscribed' ? 'unsubscribed' : 'subscribed'
    setExpandedContactId(null)
    setMenuAnchorRect(null)

    patchContactMutation.mutate(
      {
        contactId: contact.id,
        payload: { status: nextStatus },
      },
      {
        onSuccess: () => {
          onAction(`Contact “${contact.email}” marked as ${nextStatus}.`)
        },
        onError: (err) => {
          onAction(formatApiErrorMessage(err))
        },
      }
    )
  }

  // Delete contact
  const handleDeleteContact = () => {
    if (!deleteContactTarget) return
    deleteContactMutation.mutate(deleteContactTarget.id, {
      onSuccess: (res) => {
        const deletedEmail = deleteContactTarget.email
        setDeleteContactTarget(null)
        onAction(res.message || `Contact “${deletedEmail}” deleted.`)
      },
      onError: (err) => {
        onAction(formatApiErrorMessage(err))
      },
    })
  }

  // Open Import CSV Modal
  const handleOpenImportModal = () => {
    setImportFile(null)
    setImportTags(selectedTagFilter ? [selectedTagFilter] : [])
    setImportError(null)
    setImportResult(null)
    setImportModalOpen(true)
  }

  const handleSubmitImportCsv = (e: React.FormEvent) => {
    e.preventDefault()
    if (!importFile) {
      setImportError('Please select a UTF-8 CSV file to import.')
      return
    }

    setImportError(null)
    setImportResult(null)
    importContactsMutation.mutate(
      { file: importFile, tags: importTags },
      {
        onSuccess: (res) => {
          if (res.data) setImportResult(res.data)
          const blockedList = res.data?.blocked
          if (Array.isArray(blockedList) && blockedList.length > 0) {
            onAction(
              `warning:${res.message || `Imported ${res.data?.created ?? 0} contacts. Blocked (${blockedList.length}): ${blockedList.slice(0, 3).join(', ')}`}`
            )
          } else {
            onAction(res.message || 'Contacts imported successfully.')
          }
        },
        onError: (err) => {
          setImportError(formatApiErrorMessage(err))
        },
      }
    )
  }

  return (
    <>
      {/* Page Heading Row */}
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            NANOMAILER WORKSPACE <span>/</span> CONTACTS
          </div>
          <h1>Contacts</h1>
          <p>
            {activeTab === 'contacts'
              ? selectedTagFilter
                ? `Showing contacts tagged with “${selectedTagFilter}”.`
                : 'Manage subscribers, custom attributes, tags, and bulk CSV imports.'
              : 'Browse and filter your audience by contact tags.'}
          </p>
        </div>

        <div className="page-heading-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              if (activeTab === 'contacts') refetchContacts()
              else refetchTags()
            }}
            disabled={activeTab === 'contacts' ? contactsLoading || contactsFetching : tagsLoading || tagsFetching}
            title="Refresh data"
          >
            <RefreshCw
              size={14}
              className={
                (activeTab === 'contacts' ? contactsFetching : tagsFetching) ? 'animate-spin' : ''
              }
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            className="button button-secondary"
            onClick={handleOpenImportModal}
          >
            <Upload size={14} />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            className="button button-primary"
            onClick={handleOpenCreateContact}
          >
            <Plus size={15} />
            <span>Add contact</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="section-tabs mb-[22px]" >
        <button
          type="button"
          className={activeTab === 'contacts' ? 'active' : ''}
          onClick={() => handleTabChange('contacts')}
        >
          All contacts
        </button>
        <button
          type="button"
          className={activeTab === 'tags' ? 'active' : ''}
          onClick={() => handleTabChange('tags')}
        >
          Tags ({availableTags.length})
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: ALL CONTACTS                                      */}
      {/* ======================================================== */}
      {activeTab === 'contacts' && (
        <>
          {/* Active Tag Filter Banner */}
          {selectedTagFilter && (
            <div
              className="flex items-center justify-between py-2.5 px-4 mb-3.5 bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] border border-solid border-[#bfdbfe] dark:border-[rgba(59,130,246,0.35)] rounded-[9px] text-[#1e40af] dark:text-[#93c5fd] text-[13.5px]"
            >
              <div className="flex items-center gap-2">
                <Tag size={15} className="text-[#2563eb]" />
                <span>
                  Filtered by tag: <b>{selectedTagFilter}</b> ({totalContacts.toLocaleString()}{' '}
                  {totalContacts === 1 ? 'contact' : 'contacts'})
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearTagFilter}
                className="inline-flex items-center gap-1 bg-transparent border-0 text-[#2563eb] font-semibold text-[13px] cursor-pointer"
              >
                <span>Clear tag filter</span>
                <X size={14} />
              </button>
            </div>
          )}

          <section className="data-panel">
            <div className="data-panel-top">
              <div>
                <h2>{selectedTagFilter ? `Tag: ${selectedTagFilter}` : 'All contacts'}</h2>
                <p>
                  {totalContacts.toLocaleString()} {totalContacts === 1 ? 'contact' : 'contacts'} · Page{' '}
                  {page} of {Math.max(1, totalPages)}
                </p>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="table-filter-bar">
              <label className="table-search-control">
                <Search size={15} aria-hidden="true" />
                <input
                  aria-label="Search contacts"
                  placeholder="Search by name or email…"
                  value={contactSearchInput}
                  onChange={(e) => setContactSearchInput(e.target.value)}
                />
                {contactSearchInput && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setContactSearchInput('')}
                  >
                    ×
                  </button>
                )}
              </label>

              <div className="table-filter-controls">
                <label className="table-filter-control">
                  {/* <span>Status</span> */}
                  <select
                    aria-label="Filter by status"
                    value={selectedStatus}
                    onChange={(e) => {
                      setSelectedStatus(e.target.value)
                      setPage(1)
                    }}
                  >
                    <option value="All statuses">All statuses</option>
                    <option value="subscribed">Subscribed</option>
                    <option value="unsubscribed">Unsubscribed</option>
                  </select>
                </label>

                <label className="table-filter-control">
                  {/* <span>Tag</span> */}
                  <select
                    aria-label="Filter by tag"
                    value={selectedTagFilter || 'all'}
                    onChange={(e) => {
                      const val = e.target.value
                      if (val === 'all') handleClearTagFilter()
                      else handleSelectTagFilter(val)
                    }}
                  >
                    <option value="all">All tags</option>
                    {availableTags.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="table-reset-button"
                  disabled={!contactSearchInput && selectedStatus === 'All statuses' && !selectedTagFilter}
                  onClick={() => {
                    setContactSearchInput('')
                    setDebouncedSearch('')
                    setSelectedStatus('All statuses')
                    handleClearTagFilter()
                    setPage(1)
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="desktop-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Tags</th>
                    <th>Attributes</th>
                    <th>Created</th>
                    <th className="text-right w-[60px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contactsLoading ? (
                    <tr>
                      <td colSpan={6} className="p-0">
                        <TableSkeleton rows={6} columns={5} showHeader={false} />
                      </td>
                    </tr>
                  ) : contactsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="table-empty-state">
                        {debouncedSearch || selectedStatus !== 'All statuses' || selectedTagFilter
                          ? 'No matching contacts found. Try adjusting your search or filters.'
                          : 'No contacts added yet. Click "+ Add contact" or "Import CSV" to get started.'}
                      </td>
                    </tr>
                  ) : (
                    contactsList.map((contact, idx) => {
                      const fName = typeof contact.first_name === 'string' ? contact.first_name : ''
                      const lName = typeof contact.last_name === 'string' ? contact.last_name : ''
                      const fullName = `${fName} ${lName}`.trim() || 'Unnamed Contact'
                      const emailText = typeof contact.email === 'string' ? contact.email : ''
                      const initials =
                        ((fName[0] || '') + (lName[0] || '')).toUpperCase() ||
                        (emailText[0] || 'C').toUpperCase()
                      const isExpanded = expandedContactId === contact.id
                      const attrEntries =
                        contact.attributes && typeof contact.attributes === 'object'
                          ? Object.entries(contact.attributes)
                          : []

                      return (
                        <tr
                          key={contact.id || idx}
                          className={`${`${isExpanded ? 'row-action-active' : ''} relative cursor-pointer`} ${(isExpanded) ? "z-[100]" : "z-[1]"}`}
                          style={{ backgroundColor: isExpanded ? '#f8fafc' : undefined }}
                          onClick={() => {
                            setViewContactSnapshot(contact)
                            setViewContactId(contact.id)
                          }}
                        >
                          <td>
                            <div className="table-name-cell">
                              <span className="table-row-avatar avatar-contact">{initials}</span>
                              <span>
                                <b>{fullName}</b>
                                <small>{emailText}</small>
                              </span>
                            </div>
                          </td>
                          <td>
                            <StatusBadge status={contact.status || 'subscribed'} />
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <div className="flex flex-wrap gap-1">
                              {Array.isArray(contact.tags) && contact.tags.length > 0 ? (
                                contact.tags.map((tag) => (
                                  <button
                                    key={tag}
                                    type="button"
                                    onClick={() => handleSelectTagFilter(tag)}
                                    title={`Filter by ${tag}`}
                                    className="inline-flex items-center gap-1 py-0.5 px-2 rounded-[6px] text-[12px] font-medium bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#1d4ed8] dark:text-[#93c5fd] border border-solid border-[#dbeafe] dark:border-[rgba(59,130,246,0.35)] cursor-pointer"
                                  >
                                    {tag}
                                  </button>
                                ))
                              ) : (
                                <span className="text-[#94a3b8] text-[12.5px]">No tags</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="flex flex-wrap gap-1">
                              {attrEntries.length > 0 ? (
                                attrEntries.slice(0, 3).map(([k, v]) => (
                                  <span
                                    key={k}
                                    className="py-0.5 px-[7px] rounded-[5px] text-[11.5px] bg-[#f1f5f9] dark:bg-[#0f172a] text-[#334155] dark:text-[#cbd5e1] border border-solid border-[#e2e8f0] dark:border-[#475569]"
                                  >
                                    <b>{k}:</b> {String(v)}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[#94a3b8] text-[12.5px]">—</span>
                              )}
                              {attrEntries.length > 3 && (
                                <span className="text-[11.5px] text-[#64748b] dark:text-[#94a3b8]">
                                  +{attrEntries.length - 3}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="text-[#64748b] dark:text-[#94a3b8] text-[13px]">
                            {formatDate(contact.created_at)}
                          </td>
                          <td
                            className="row-action-cell text-right relative"
                            
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className={`row-action-trigger ${isExpanded ? 'active' : ''}`}
                              aria-label={`Open ${emailText || 'contact'} actions`}
                              aria-expanded={isExpanded}
                              onClick={(e) => {
                                e.stopPropagation()
                                const rect = e.currentTarget.getBoundingClientRect()
                                if (isExpanded) {
                                  setExpandedContactId(null)
                                  setMenuAnchorRect(null)
                                } else {
                                  setExpandedContactId(contact.id)
                                  setMenuAnchorRect(rect)
                                }
                              }}
                            >
                              <MoreHorizontal size={16} />
                            </button>

                            <FloatingRowActionMenu
                              isOpen={isExpanded}
                              anchorRect={menuAnchorRect}
                              onClose={() => {
                                setExpandedContactId(null)
                                setMenuAnchorRect(null)
                              }}
                            >
                              <RowActionMenuItem
                                icon={Eye}
                                label="View details"
                                onClick={() => {
                                  setViewContactSnapshot(contact)
                                  setViewContactId(contact.id)
                                  setExpandedContactId(null)
                                  setMenuAnchorRect(null)
                                }}
                              />
                              <RowActionMenuItem
                                icon={Pencil}
                                label="Edit contact"
                                onClick={() => handleOpenEditContact(contact)}
                              />
                              <RowActionMenuItem
                                icon={UserCheck}
                                label={
                                  contact.status === 'subscribed'
                                    ? 'Mark as unsubscribed'
                                    : 'Mark as subscribed'
                                }
                                onClick={() => handleQuickToggleStatus(contact)}
                              />
                              <RowActionDivider />
                              <RowActionMenuItem
                                icon={Trash2}
                                label="Delete contact"
                                isDanger
                                onClick={() => {
                                  setDeleteContactTarget(contact)
                                  setExpandedContactId(null)
                                  setMenuAnchorRect(null)
                                }}
                              />
                            </FloatingRowActionMenu>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Server-side Pagination */}
            <TablePagination
              pageIndex={page - 1}
              pageSize={pageSize}
              totalItems={totalContacts}
              pageSizeOptions={[10, 20, 50]}
              onPageChange={(nextIndex) => setPage(nextIndex + 1)}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize)
                setPage(1)
              }}
            />
          </section>
        </>
      )}

      {/* ======================================================== */}
      {/* TAB 2: TAGS DIRECTORY                                    */}
      {/* ======================================================== */}
      {activeTab === 'tags' && (
        <ContactTagsPanel
          availableTags={availableTags}
          filteredTags={filteredTags}
          tagSearch={tagSearch}
          tagsLoading={tagsLoading}
          onTagSearchChange={setTagSearch}
          onOpenCreateContact={handleOpenCreateContact}
          onSelectTagFilter={handleSelectTagFilter}
        />
      )}

      {/* ======================================================== */}
      {/* MODAL 1: ADD CONTACT (POST /api/contacts/add-contact)    */}
      {/* ======================================================== */}
      {createContactOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !createContactMutation.isPending) {
              setCreateContactOpen(false)
            }
          }}
        >
          <section
            className="action-dialog w-[min(540px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-contact-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={createContactMutation.isPending}
              onClick={() => setCreateContactOpen(false)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <UserPlus size={19} />
            </div>
            <div className="eyebrow">ADD CONTACT</div>
            <h2 id="create-contact-title">Add a new contact</h2>
            <p>Create a subscriber with optional tags and custom JSON attributes.</p>

            {contactFormError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mb-3.5 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{safeRenderText(contactFormError)}</span>
              </div>
            )}

            <form onSubmit={handleSubmitCreateContact} className="dialog-form">
              <label>
                <span>
                  Email address <strong className="text-[#ef4444]">*</strong>
                </span>
                <input
                  type="email"
                  placeholder="john@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  disabled={createContactMutation.isPending}
                  autoFocus
                  required
                />
              </label>

              <div className="modal-two-col-grid">
                <label>
                  First name
                  <input
                    type="text"
                    placeholder="John"
                    value={contactFirstName}
                    onChange={(e) => setContactFirstName(e.target.value)}
                    disabled={createContactMutation.isPending}
                  />
                </label>
                <label>
                  Last name
                  <input
                    type="text"
                    placeholder="Smith"
                    value={contactLastName}
                    onChange={(e) => setContactLastName(e.target.value)}
                    disabled={createContactMutation.isPending}
                  />
                </label>
              </div>

              <TagMultiSelectInput
                availableTags={availableTags}
                selectedTags={contactSelectedTags}
                onChange={setContactSelectedTags}
                disabled={createContactMutation.isPending}
              />

              <AttributesKeyValueEditor
                pairs={contactAttrPairs}
                onChange={setContactAttrPairs}
                disabled={createContactMutation.isPending}
              />

              <button
                type="submit"
                className="button button-primary dialog-submit mt-2.5"
                disabled={createContactMutation.isPending}
                
              >
                {createContactMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Adding contact…</span>
                  </>
                ) : (
                  <span>Add contact</span>
                )}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: EDIT CONTACT (PATCH /api/contacts/update-contact)*/}
      {/* ======================================================== */}
      {editContactTarget && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !patchContactMutation.isPending) {
              setEditContactTarget(null)
            }
          }}
        >
          <section
            className="action-dialog w-[min(540px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-contact-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={patchContactMutation.isPending}
              onClick={() => setEditContactTarget(null)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <Pencil size={19} />
            </div>
            <div className="eyebrow">UPDATE CONTACT</div>
            <h2 id="edit-contact-title">Edit contact</h2>
            <p>Update contact details, subscription status, tags, and attributes.</p>

            {contactFormError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mb-3.5 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{safeRenderText(contactFormError)}</span>
              </div>
            )}

            <form onSubmit={handleSubmitEditContact} className="dialog-form">
              <div className="modal-two-col-grid">
                <label>
                  <span>
                    Email address <strong className="text-[#ef4444]">*</strong>
                  </span>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    disabled={patchContactMutation.isPending}
                    required
                  />
                </label>

                <label>
                  Subscription status
                  <select
                    value={contactStatus}
                    onChange={(e) => setContactStatus(e.target.value)}
                    disabled={patchContactMutation.isPending}
                  >
                    <option value="subscribed">Subscribed</option>
                    <option value="unsubscribed">Unsubscribed</option>
                  </select>
                </label>
              </div>

              <div className="modal-two-col-grid">
                <label>
                  First name
                  <input
                    type="text"
                    placeholder="Johnny"
                    value={contactFirstName}
                    onChange={(e) => setContactFirstName(e.target.value)}
                    disabled={patchContactMutation.isPending}
                  />
                </label>
                <label>
                  Last name
                  <input
                    type="text"
                    placeholder="Smith"
                    value={contactLastName}
                    onChange={(e) => setContactLastName(e.target.value)}
                    disabled={patchContactMutation.isPending}
                  />
                </label>
              </div>

              <TagMultiSelectInput
                availableTags={availableTags}
                selectedTags={contactSelectedTags}
                onChange={setContactSelectedTags}
                disabled={patchContactMutation.isPending}
              />

              <AttributesKeyValueEditor
                pairs={contactAttrPairs}
                onChange={setContactAttrPairs}
                disabled={patchContactMutation.isPending}
              />

              <button
                type="submit"
                className="button button-primary dialog-submit mt-2.5"
                disabled={patchContactMutation.isPending}
                
              >
                {patchContactMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Saving changes…</span>
                  </>
                ) : (
                  <span>Save changes</span>
                )}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: IMPORT CONTACTS CSV (POST /api/contacts/import) */}
      {/* ======================================================== */}
      {importModalOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !importContactsMutation.isPending) {
              setImportModalOpen(false)
            }
          }}
        >
          <section
            className="action-dialog w-[min(520px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-contacts-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={importContactsMutation.isPending}
              onClick={() => setImportModalOpen(false)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <FileSpreadsheet size={19} />
            </div>
            <div className="eyebrow">BULK IMPORT</div>
            <h2 id="import-contacts-title">Import contacts from CSV</h2>
            <p>
              Upload a UTF-8 CSV file containing an <code>email</code> column (optional:{' '}
              <code>first_name</code>, <code>last_name</code>).
            </p>

            {importError && (
              <div
                className="flex items-center gap-2 py-[9px] px-3 mb-3.5 bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] rounded-[8px] text-[#b91c1c] dark:text-[#fca5a5] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{safeRenderText(importError)}</span>
              </div>
            )}

            {importResult && (
              <div
                className="py-3 px-3.5 mb-3.5 bg-[#f0fdf4] dark:bg-[rgba(16,185,129,0.14)] border border-solid border-[#bbf7d0] dark:border-[rgba(16,185,129,0.35)] rounded-[8px] text-[#166534] dark:text-[#6ee7b7]"
              >
                <div className="flex items-center gap-[7px] font-bold mb-2">
                  <CheckCircle2 size={16} />
                  <span>Import completed!</span>
                </div>
                <div className="grid grid-cols-[repeat(3,_1fr)] gap-2 text-[13px]">
                  <div className="bg-[#ffffff] dark:bg-[#111827] p-2 rounded-[6px] text-center border border-solid border-[#dcfce7] dark:border-[rgba(16,185,129,0.35)]">
                    <strong className="block text-[16px] text-[#15803d] dark:text-[#6ee7b7]">
                      {importResult.created}
                    </strong>
                    <span>Created</span>
                  </div>
                  <div className="bg-[#ffffff] dark:bg-[#111827] p-2 rounded-[6px] text-center border border-solid border-[#dcfce7] dark:border-[rgba(16,185,129,0.35)]">
                    <strong className="block text-[16px] text-[#0369a1] dark:text-[#93c5fd]">
                      {importResult.existing}
                    </strong>
                    <span>Existing</span>
                  </div>
                  <div className="bg-[#ffffff] dark:bg-[#111827] p-2 rounded-[6px] text-center border border-solid border-[#dcfce7] dark:border-[rgba(16,185,129,0.35)]">
                    <strong className="block text-[16px] text-[#b91c1c] dark:text-[#fca5a5]">
                      {importResult.invalid}
                    </strong>
                    <span>Invalid</span>
                  </div>
                </div>
                {Array.isArray(importResult.blocked) && importResult.blocked.length > 0 && (
                  <div className="mt-2.5 p-2.5 rounded-[6px] bg-[#fffbeb] dark:bg-[rgba(245,158,11,0.14)] border border-solid border-[#fde68a] dark:border-[rgba(245,158,11,0.35)] text-[#92400e] dark:text-[#fbbf24] text-[12.5px]">
                    <strong>
                      Blocked and won&apos;t receive mail ({importResult.blocked.length}):
                    </strong>{' '}
                    <span>
                      {importResult.blocked.slice(0, 4).join(', ')}
                      {importResult.blocked.length > 4
                        ? ` and ${importResult.blocked.length - 4} more`
                        : ''}
                    </span>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmitImportCsv} className="dialog-form">
              <div>
                <span className="block text-[13px] font-[650] text-[#4b5d73] dark:text-[#cbd5e1] mb-1.5">
                  CSV File <strong className="text-[#ef4444]">*</strong>
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null
                    setImportFile(f)
                    setImportError(null)
                    setImportResult(null)
                  }}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const f = e.dataTransfer.files?.[0]
                    if (f) {
                      setImportFile(f)
                      setImportError(null)
                      setImportResult(null)
                    }
                  }}
                  className="border-[1.5px] border-dashed border-[#cbd5e1] dark:border-[#475569] rounded-[10px] py-5 px-4 text-center bg-[#f8fafc] dark:bg-[#0f172a] cursor-pointer"
                >
                  <Upload size={22} className="mx-auto mb-2 text-blue-600" />
                  {importFile ? (
                    <div>
                      <strong className="block text-[13.5px] text-[#0f172a] dark:text-[#f8fafc]">
                        {importFile.name}
                      </strong>
                      <small className="text-[#64748b] dark:text-[#94a3b8]">
                        {(importFile.size / 1024).toFixed(1)} KB · Click to change file
                      </small>
                    </div>
                  ) : (
                    <div>
                      <strong className="block text-[13.5px] text-[#334155] dark:text-[#cbd5e1]">
                        Click to choose or drag & drop CSV file
                      </strong>
                      <small className="text-[#64748b] dark:text-[#94a3b8]">UTF-8 CSV with an email column</small>
                    </div>
                  )}
                </div>
              </div>

              <TagMultiSelectInput
                availableTags={availableTags}
                selectedTags={importTags}
                onChange={setImportTags}
                disabled={importContactsMutation.isPending}
                label="Apply tags to imported contacts (optional)"
                placeholder="Select or add tags for imported contacts…"
              />

              <div className="flex gap-2 mt-2.5">
                <button
                  type="button"
                  className="button button-secondary flex-1"
                  
                  disabled={importContactsMutation.isPending}
                  onClick={() => setImportModalOpen(false)}
                >
                  {importResult ? 'Close' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="button button-primary flex-1"
                  
                  disabled={importContactsMutation.isPending || !importFile}
                >
                  {importContactsMutation.isPending ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Importing…</span>
                    </>
                  ) : (
                    <span>Import contacts</span>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: CONTACT DETAILS (GET /api/contacts/get-contact) */}
      {/* ======================================================== */}
      {viewContactId && activeContactDetail && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setViewContactId(null)
              setViewContactSnapshot(null)
            }
          }}
        >
          <section
            className="action-dialog action-dialog-lg w-[min(540px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-details-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              onClick={() => {
                setViewContactId(null)
                setViewContactSnapshot(null)
              }}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon">
              <UserCheck size={19} />
            </div>
            <div className="eyebrow">CONTACT DETAILS</div>
            <h2 id="contact-details-title">
              {`${activeContactDetail.first_name || ''} ${activeContactDetail.last_name || ''}`.trim() ||
                activeContactDetail.email}
            </h2>
            <p className="flex items-center gap-2">
              <span>{activeContactDetail.email}</span>
              {contactDetailLoading && <Loader2 size={13} className="animate-spin text-blue-500" />}
            </p>

            <div className="modal-details-body">
              <div
                className="flex justify-between py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Contact ID</span>
                <code className="text-[12px] text-[#0f172a] dark:text-[#f8fafc] break-all">
                  {activeContactDetail.id}
                </code>
              </div>

              <div
                className="flex justify-between items-center py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Status</span>
                <StatusBadge status={activeContactDetail.status || 'subscribed'} />
              </div>

              <div
                className="flex flex-col gap-1.5 py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Tags</span>
                <div className="flex flex-wrap gap-[5px]">
                  {Array.isArray(activeContactDetail.tags) && activeContactDetail.tags.length > 0 ? (
                    activeContactDetail.tags.map((tag) => (
                      <span
                        key={tag}
                        className="py-0.5 px-2 rounded-[6px] text-[12px] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#1d4ed8] dark:text-[#93c5fd] border border-solid border-[#dbeafe] dark:border-[rgba(59,130,246,0.35)]"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-[#94a3b8]">None</span>
                  )}
                </div>
              </div>

              <div
                className="flex flex-col gap-1 py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Attributes</span>
                {activeContactDetail.attributes &&
                Object.keys(activeContactDetail.attributes).length > 0 ? (
                  <pre
                    className="m-0 p-2 bg-[#f1f5f9] dark:bg-[#0f172a] rounded-[6px] text-[12px] overflow-x-auto"
                  >
                    {JSON.stringify(activeContactDetail.attributes, null, 2)}
                  </pre>
                ) : (
                  <span className="text-[#94a3b8] text-[13px]">No attributes</span>
                )}
              </div>

              <div
                className="flex justify-between py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Created</span>
                <span>{formatDateTime(activeContactDetail.created_at)}</span>
              </div>

              <div
                className="flex justify-between py-2 px-3 bg-[#f8fafc] dark:bg-[#0f172a] rounded-[7px]"
              >
                <span className="text-[#64748b] dark:text-[#94a3b8]">Last Updated</span>
                <span>{formatDateTime(activeContactDetail.updated_at)}</span>
              </div>
            </div>

            <div className="flex gap-[9px] mt-[18px]">
              <button
                type="button"
                className="button button-secondary flex-1"
                
                onClick={() => {
                  setViewContactId(null)
                  setViewContactSnapshot(null)
                }}
              >
                Close
              </button>
              <button
                type="button"
                className="button button-primary flex-1"
                
                onClick={() => {
                  const target = activeContactDetail
                  setViewContactId(null)
                  setViewContactSnapshot(null)
                  handleOpenEditContact(target)
                }}
              >
                Edit contact
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: DELETE CONTACT (DELETE /api/contacts/delete)    */}
      {/* ======================================================== */}
      {deleteContactTarget && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteContactMutation.isPending) {
              setDeleteContactTarget(null)
            }
          }}
        >
          <section
            className="action-dialog action-dialog-sm w-[min(420px,_100%)] relative"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-contact-title"
            
          >
            <button
              type="button"
              className="dialog-close top-3 right-3.5 z-[10]"
              aria-label="Close dialog"
              disabled={deleteContactMutation.isPending}
              onClick={() => setDeleteContactTarget(null)}
              
            >
              <X size={18} />
            </button>

            <div className="dialog-icon bg-[#fee2e2] dark:bg-[rgba(239,68,68,0.14)] text-[#dc2626]" >
              <Trash2 size={19} />
            </div>
            <div className="eyebrow text-[#dc2626]" >
              DANGER ZONE
            </div>
            <h2 id="delete-contact-title">Delete contact</h2>
            <p>
              Are you sure you want to delete <b>{deleteContactTarget.email}</b>? This action cannot
              be undone.
            </p>

            <div className="flex gap-[9px] mt-[18px]">
              <button
                type="button"
                className="button button-secondary flex-1"
                
                disabled={deleteContactMutation.isPending}
                onClick={() => setDeleteContactTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger flex-1"
                
                disabled={deleteContactMutation.isPending}
                onClick={handleDeleteContact}
              >
                {deleteContactMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Deleting…</span>
                  </>
                ) : (
                  <span>Delete contact</span>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
