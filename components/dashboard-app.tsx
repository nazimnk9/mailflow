'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Activity, AlertCircle, Bell, Blocks, Braces, ChartNoAxesCombined, Check, CheckCheck, ChevronDown, CircleHelp, ContactRound, CreditCard, Globe2, Inbox, Kanban, LayoutDashboard, LayoutTemplate, LifeBuoy, ListFilter, Loader2, LogOut, MailCheck, Menu, MessageSquare, PanelLeftClose, PanelLeftOpen, Plus, Route, Search, Send, Settings2, ShieldBan, Sliders, Smartphone, Sparkles, UserCircle2, Users, Webhook, Workflow, X } from '@/components/solar-icons'
import { Button } from '@/components/ui/button'
import { BrandMark } from '@/components/brand-mark'
import { DashboardTabEnhancer } from '@/components/dashboard/dashboard-tab-enhancer'
import { DashboardSidebarEnhancer } from '@/components/dashboard/dashboard-sidebar-enhancer'
import { ThemeToggle } from '@/components/theme-toggle'
import { WorkspaceGate } from '@/components/workspace-gate'
import { CreateWorkspaceModal } from '@/components/create-workspace-modal'
import { dashboardNav, type MockRow } from '@/lib/mock-data'
import { createContact, issueApiKey, verifySendingDomain } from '@/lib/services'
import { DashboardContent } from '@/components/dashboard-content'
import { authToken } from '@/lib/auth-token'
import { useLogoutMutation, useProfileQuery } from '@/lib/hooks/use-auth-mutations'
import { useAcceptInvitationMutation, useWorkspacesQuery } from '@/lib/hooks/use-workspaces-query'
import type { WorkspaceInvitation, WorkspaceItem } from '@/lib/api/workspaces'

const iconMap: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  LayoutDashboard,
  Send,
  ContactRound,
  Workflow,
  MailCheck,
  Globe2,
  Braces,
  ListFilter,
  ShieldBan,
  ChartNoAxesCombined,
  Blocks,
  CreditCard,
  Settings2,
  CircleHelp,
  Kanban,
  CheckCheck,
  Inbox,
  Smartphone,
  MessageSquare,
  Route,
  Sliders,
  Sparkles,
  Users,
  Webhook,
  LayoutTemplate,
}
const actionSchema = z.object({ name: z.string().optional(), email: z.string().optional(), domain: z.string().optional(), message: z.string().optional() })
type ActionValues = z.infer<typeof actionSchema>
type DialogAction = 'contact' | 'key' | 'domain' | 'list' | 'form' | 'attribute' | 'ticket' | null

export function DashboardApp({ route }: { route: string }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [sidebarProfileOpen, setSidebarProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [dialog, setDialog] = useState<DialogAction>(null)
  const [notice, setNotice] = useState('')
  const [completed, setCompleted] = useState<string[]>(['profile'])
  const [customRows, setCustomRows] = useState<MockRow[]>([])
  const [dialogSuccess, setDialogSuccess] = useState(false)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})
  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }))
  }
  const sidebarScrollRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const mobileCloseRef = useRef<HTMLButtonElement>(null)
  const workspaceRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const topbarProfileRef = useRef<HTMLDivElement>(null)
  const sidebarProfileRef = useRef<HTMLDivElement>(null)
  const quickCreateRef = useRef<HTMLDivElement>(null)

  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ActionValues>({ resolver: zodResolver(actionSchema), defaultValues: { name: '', email: '', domain: '' } })
  const routePath = route || 'overview'
  const normalizedPath = `/app/${routePath}`
  const pageTitle = routePath.split('/').at(-1)?.replace(/-/g, ' ') ?? 'Overview'
  const allItems = useMemo(() => dashboardNav.flatMap((group) => group.items), [])
  const searchResults = search.trim() ? allItems.filter((item) => item.label.toLowerCase().includes(search.toLowerCase())) : []

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('metromail-demo-state')
      if (saved) {
        const parsed = JSON.parse(saved) as { completed?: string[]; customRows?: MockRow[] }
        if (parsed.completed) setCompleted(parsed.completed)
        if (parsed.customRows) setCustomRows(parsed.customRows)
      }
    } catch { /* Ignore invalid demo data and continue with the fresh state. */ }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('metromail-demo-state', JSON.stringify({ completed, customRows }))
  }, [completed, customRows])

  // Click outside listener for all popover menus
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node
      if (topbarProfileRef.current && !topbarProfileRef.current.contains(target)) {
        setProfileOpen(false)
      }
      if (sidebarProfileRef.current && !sidebarProfileRef.current.contains(target)) {
        setSidebarProfileOpen(false)
      }
      if (workspaceRef.current && !workspaceRef.current.contains(target)) {
        setWorkspaceOpen(false)
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setNotificationsOpen(false)
      }
      if (quickCreateRef.current && !quickCreateRef.current.contains(target)) {
        setQuickOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !dialog) {
        setWorkspaceOpen(false)
        setProfileOpen(false)
        setSidebarProfileOpen(false)
        setNotificationsOpen(false)
        setQuickOpen(false)
        setMobileOpen(false)
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [dialog])

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => mobileCloseRef.current?.focus())
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!dialog) return
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const getFocusable = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(selector) ?? [])
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => getFocusable()[0]?.focus())
    const handleDialogKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setDialog(null)
        return
      }
      if (event.key !== 'Tab') return
      const focusable = getFocusable()
      const first = focusable[0]
      const last = focusable.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', handleDialogKeys)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleDialogKeys)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [dialog, dialogSuccess])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3200)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const openAction = (action: DialogAction) => { setDialog(action); setDialogSuccess(false); setQuickOpen(false); reset({ name: '', email: '', domain: '', message: '' }) }
  const toggleChecklist = (id: string) => setCompleted((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const addCustomRows = (rows: MockRow[]) => {
    const nextRows = [...rows, ...customRows]
    setCustomRows(nextRows)
    window.localStorage.setItem('metromail-demo-state', JSON.stringify({ completed, customRows: nextRows }))
  }
  const submitAction = handleSubmit(async (values) => {
    if (dialog === 'contact') {
      const parsed = z.object({ name: z.string().trim().min(2, 'Add at least 2 characters.'), email: z.string().trim().email('Enter a valid email address.') }).safeParse(values)
      if (!parsed.success) { parsed.error.issues.forEach((issue) => setError(issue.path[0] as keyof ActionValues, { message: issue.message })); return }
      const created = await createContact(parsed.data)
      setCustomRows((current) => [created, ...current])
      setNotice('Contact added to your demo audience.')
    }
    if (dialog === 'key') {
      const parsed = z.string().trim().min(2, 'Add at least 2 characters.').safeParse(values.name ?? '')
      if (!parsed.success) { setError('name', { message: parsed.error.message }); return }
      const created = await issueApiKey(parsed.data)
      setCustomRows((current) => [created, ...current])
      setNotice('API key created. It is masked by default.')
    }
    if (dialog === 'domain') {
      const parsed = z.string().trim().regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i, 'Enter a valid domain name.').safeParse(values.domain ?? '')
      if (!parsed.success) { setError('domain', { message: parsed.error.message }); return }
      await verifySendingDomain(parsed.data)
      setNotice('Verification check queued for your demo domain.')
    }
    if (dialog === 'list' || dialog === 'form' || dialog === 'attribute') {
      const parsed = z.string().trim().min(2, 'Add at least 2 characters.').safeParse(values.name ?? '')
      if (!parsed.success) { setError('name', { message: parsed.error.message }); return }
      const created: MockRow = {
        name: parsed.data,
        detail: dialog === 'list' ? 'Marketing audience list · Demo data' : dialog === 'form' ? 'Signup form · Frontend demo' : 'Contact attribute · Frontend demo',
        status: dialog === 'form' ? 'Draft' : 'Active',
        metric: dialog === 'list' ? '0 contacts' : dialog === 'form' ? '0 submissions' : '0 values',
        date: new Date().toLocaleDateString(),
        kind: dialog === 'list' ? 'List' : dialog === 'form' ? 'Signup form' : 'Attribute',
      }
      setCustomRows((current) => [created, ...current])
      setNotice(`${created.name} created in your demo workspace.`)
    }
    if (dialog === 'ticket') {
      const parsed = z.object({ name: z.string().trim().min(2, 'Add your name.'), email: z.string().trim().email('Enter a valid email address.'), message: z.string().trim().min(10, 'Add at least 10 characters.').max(1000, 'Keep the message under 1,000 characters.') }).safeParse(values)
      if (!parsed.success) { parsed.error.issues.forEach((issue) => setError(issue.path[0] as keyof ActionValues, { message: issue.message })); return }
      setNotice('Support request submitted in demo mode. No message was sent.')
    }
    setDialogSuccess(true)
  })
  const runQuickAction = (action: DialogAction | 'campaign' | 'import') => {
    setQuickOpen(false)
    if (action === 'campaign') { window.location.href = '/app/campaigns/create'; return }
    if (action === 'import') { window.location.href = '/app/contacts/import'; return }
    if (action === 'key') { window.location.href = '/app/api-keys'; return }
    openAction(action)
  }
  const { data: profileRes } = useProfileQuery()
  const profile = profileRes?.data
  const displayName = profile?.full_name?.trim() || 'Account'
  const displayEmail = profile?.email || authToken.getUserEmail() || ''
  const avatarUrl = profile?.avatar_url || ''
  const userInitials = useMemo(() => {
    const clean = (profile?.full_name || '').trim()
    if (clean) {
      const parts = clean.split(/\s+/)
      if (parts.length >= 2) return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
      return clean.slice(0, 2).toUpperCase()
    }
    return displayEmail ? displayEmail.slice(0, 2).toUpperCase() : 'U'
  }, [profile?.full_name, displayEmail])

  const queryClient = useQueryClient()
  const {
    data: workspacesRes,
    isLoading: workspacesLoading,
    isFetching: workspacesFetching,
    refetch: refetchWorkspaces,
  } = useWorkspacesQuery()
  const acceptInvitationMutation = useAcceptInvitationMutation()

  useLayoutEffect(() => {
    const el = sidebarScrollRef.current
    if (!el) return
    try {
      const savedTop = window.sessionStorage.getItem('metromail-sidebar-scroll')
      if (savedTop !== null) {
        const parsedTop = Number(savedTop)
        if (!Number.isNaN(parsedTop) && parsedTop > 0) {
          el.scrollTop = parsedTop
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [route, workspacesLoading])

  const workspaces = useMemo(
    () => workspacesRes?.data?.workspaces ?? [],
    [workspacesRes?.data?.workspaces]
  )
  const workspaceInvitations = useMemo(
    () => workspacesRes?.data?.invitations ?? [],
    [workspacesRes?.data?.invitations]
  )

  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(() => authToken.getWorkspaceId() || '')
  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false)

  useEffect(() => {
    if (workspaces.length === 0) return
    const stored = authToken.getWorkspaceId()
    const match = workspaces.find((w) => w.id === (activeWorkspaceId || stored))
    const resolved = match ? match.id : workspaces[0].id
    if (resolved !== activeWorkspaceId) {
      setActiveWorkspaceId(resolved)
    }
    if (resolved && resolved !== stored) {
      authToken.setWorkspaceId(resolved)
    }
  }, [workspaces, activeWorkspaceId])

  const activeWorkspace = useMemo(
    () => workspaces.find((w: WorkspaceItem) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null,
    [workspaces, activeWorkspaceId]
  )

  // Ensure X-Workspace-ID is synchronously available in storage before rendering child pages
  if (typeof window !== 'undefined' && activeWorkspace?.id && authToken.getWorkspaceId() !== activeWorkspace.id) {
    authToken.setWorkspaceId(activeWorkspace.id)
  }

  const handleSwitchWorkspace = async (wsId: string, wsName: string) => {
    setWorkspaceOpen(false)
    if (wsId === activeWorkspace?.id) {
      setNotice(`You are already in ${wsName}.`)
      return
    }
    authToken.setWorkspaceId(wsId)
    setActiveWorkspaceId(wsId)
    await queryClient.invalidateQueries()
    setNotice(`Switched workspace to ${wsName}.`)
  }

  const handleAcceptInviteInSwitcher = async (invitationId: string) => {
    try {
      await acceptInvitationMutation.mutateAsync(invitationId)
      await refetchWorkspaces()
      setWorkspaceOpen(false)
      setNotice('Workspace invitation accepted.')
    } catch {
      setNotice('Could not accept workspace invitation.')
    }
  }

  const logoutMutation = useLogoutMutation()

  const handleSignOut = async (e?: React.MouseEvent) => {
    e?.preventDefault()
    if (logoutMutation.isPending) return
    setProfileOpen(false)
    setSidebarProfileOpen(false)
    try {
      await logoutMutation.mutateAsync()
    } catch {
      authToken.clearClientState()
      authToken.clearUserEmail()
    }
    window.location.replace('/login')
  }

  const currentLabel = allItems.find((item) => normalizedPath === item.href || normalizedPath.startsWith(`${item.href}/`))?.label ?? 'Workspace'

  if (workspacesLoading && !workspacesRes) {
    return (
      <div
        className="dashboard-layout min-h-[100vh] grid place-items-center p-6"
        
      >
        <div className="flex items-center gap-2.5 text-[#64748b] dark:text-[#94a3b8] text-[14px]">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-spin shrink-0"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          <span>Loading your workspace…</span>
        </div>
      </div>
    )
  }

  // Block dashboard access if the logged-in user has no workspace yet
  if (!workspacesLoading && workspacesRes && workspaces.length === 0) {
    return (
      <WorkspaceGate
        invitations={workspaceInvitations}
        userEmail={displayEmail}
        isRefetching={workspacesFetching}
        onRefresh={() => refetchWorkspaces()}
        onWorkspaceReady={() => refetchWorkspaces()}
        onSignOut={() => handleSignOut()}
      />
    )
  }

  return <div className="dashboard-layout">
    <DashboardTabEnhancer route={route} />
    {mobileOpen && <button className="mobile-sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`dashboard-sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`} aria-label="Workspace navigation">
      <DashboardSidebarEnhancer route={route} />
      <div className="sidebar-brand-row">
        <div className="sidebar-brand-lockup-wrap" aria-hidden={collapsed}>
          <BrandMark compact />
        </div>
        <button
          type="button"
          className={`sidebar-collapse-button ${collapsed ? 'sidebar-expand-button' : ''}`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={17} />}
        </button>
        <button ref={mobileCloseRef} className="sidebar-mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
          <X size={18} />
        </button>
      </div>
      <div className="workspace-switch-wrap relative z-[80]" ref={workspaceRef}>
        <button
          className="workspace-switch"
          onClick={() => setWorkspaceOpen(!workspaceOpen)}
          aria-expanded={workspaceOpen}
        >
          <span className="workspace-avatar overflow-hidden" >
            {activeWorkspace?.image_url ? (
              <img
                src={activeWorkspace.image_url}
                alt={activeWorkspace.name}
                className="w-full h-full object-cover"
              />
            ) : (
              (activeWorkspace?.name || 'M').slice(0, 1).toUpperCase()
            )}
          </span>
          <span className="workspace-details">
            <b className="overflow-hidden text-ellipsis whitespace-nowrap">
              {activeWorkspace?.name || 'Workspace'}
            </b>
            <small className="capitalize">
              {activeWorkspace?.access || 'owner'} access
            </small>
          </span>
          <ChevronDown className="workspace-chevron" size={14} />
        </button>
        {workspaceOpen && (
          <div className="workspace-menu z-[90] max-h-[min(360px,_calc(100vh_-_150px))] overflow-y-auto">
            <b>Workspaces</b>
            {workspaces.map((ws) => {
              const isCurrent = ws.id === activeWorkspace?.id
              return (
                <button
                  key={ws.id}
                  onClick={() => handleSwitchWorkspace(ws.id, ws.name)}
                >
                  <span className="workspace-avatar overflow-hidden" >
                    {ws.image_url ? (
                      <img
                        src={ws.image_url}
                        alt={ws.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (ws.name || 'W').slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block overflow-hidden text-ellipsis whitespace-nowrap">
                      {ws.name}
                    </span>
                    <small className="capitalize">
                      {isCurrent ? `Current · ${ws.access}` : `${ws.access} access`}
                    </small>
                  </span>
                  {isCurrent && <Check size={14} />}
                </button>
              )
            })}
            {workspaceInvitations.length > 0 && (
              <>
                <b className="mt-1.5">Pending Invitations</b>
                {workspaceInvitations.map((inv) => (
                  <button
                    key={inv.id}
                    onClick={() => handleAcceptInviteInSwitcher(inv.id)}
                  >
                    <MailCheck size={15} />
                    <span>
                      Accept {inv.name} <small>({inv.access})</small>
                    </span>
                  </button>
                ))}
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setWorkspaceOpen(false)
                setCreateWorkspaceOpen(true)
              }}
            >
              <Plus size={15} />
              <span>Create workspace</span>
            </button>
          </div>
        )}
      </div>
      <div
        ref={sidebarScrollRef}
        className="sidebar-scroll"
        onScroll={(e) => {
          const top = e.currentTarget.scrollTop
          try {
            window.sessionStorage.setItem('metromail-sidebar-scroll', String(top))
          } catch {
            // ignore storage errors
          }
        }}
      >
        {dashboardNav.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.label])
          const GroupIcon = group.icon ? (iconMap[group.icon] ?? Send) : null
          return (
            <div className="sidebar-group" key={group.label}>
              {!collapsed ? (
                <button
                  type="button"
                  className="sidebar-group-header-btn"
                  onClick={() => toggleGroup(group.label)}
                  aria-expanded={!isGroupCollapsed}
                  title={`${isGroupCollapsed ? 'Expand' : 'Collapse'} ${group.label}`}
                >
                  <span className="sidebar-group-header-left">
                    {GroupIcon && <GroupIcon size={16} className="sidebar-group-header-icon" />}
                    <span className="sidebar-group-label">{group.label}</span>
                  </span>
                  <ChevronDown
                    size={14}
                    className={`sidebar-group-chevron ${!isGroupCollapsed ? 'sidebar-group-chevron-open' : ''}`}
                  />
                </button>
              ) : (
                <div className="sidebar-group-label sidebar-group-label-mini" title={group.label}>
                  {GroupIcon && <GroupIcon size={16} />}
                </div>
              )}

              <div className={`sidebar-accordion ${!isGroupCollapsed || collapsed ? 'sidebar-accordion-open' : ''}`}>
                <div className="sidebar-accordion-inner">
                  <div className="sidebar-group-items">
                    {group.items.map((item) => {
                      const Icon = iconMap[item.icon] ?? LayoutDashboard
                      const active = normalizedPath === item.href || normalizedPath.startsWith(`${item.href}/`)
                      return (
                        <Link
                          key={item.href}
                          className={`sidebar-link ${active ? 'sidebar-link-active' : ''}`}
                          href={item.href}
                          title={collapsed ? item.label : undefined}
                          aria-label={collapsed ? item.label : undefined}
                          aria-current={active ? 'page' : undefined}
                          tabIndex={!isGroupCollapsed || collapsed ? 0 : -1}
                          onClick={() => {
                            if (sidebarScrollRef.current) {
                              try {
                                window.sessionStorage.setItem(
                                  'metromail-sidebar-scroll',
                                  String(sidebarScrollRef.current.scrollTop)
                                )
                              } catch {
                                // ignore storage errors
                              }
                            }
                            setMobileOpen(false)
                          }}
                        >
                          <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                          <span>{item.label}</span>
                          {item.href === '/app/logs' && <i className="sidebar-live-dot" />}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="sidebar-bottom">
        <div className="sidebar-user-wrap" ref={sidebarProfileRef}>
          <button
            type="button"
            className={`sidebar-user ${sidebarProfileOpen ? 'sidebar-user-active' : ''}`}
            onClick={() => {
              setSidebarProfileOpen(!sidebarProfileOpen)
              setProfileOpen(false)
            }}
            aria-expanded={sidebarProfileOpen}
            aria-haspopup="menu"
            title={displayEmail ? `${displayName} · ${displayEmail}` : displayName}
          >
            <span className="user-avatar overflow-hidden" >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                userInitials
              )}
            </span>
            {!collapsed && (
              <>
                <span className="sidebar-user-name">
                  <b>{displayName}</b>
                  <small>{displayEmail || 'Workspace Member'}</small>
                </span>
                <ChevronDown
                  size={14}
                  className={`sidebar-user-chevron ${sidebarProfileOpen ? 'sidebar-user-chevron-open' : ''}`}
                />
              </>
            )}
          </button>

          {sidebarProfileOpen && (
            <div
              className={`sidebar-profile-popover ${collapsed ? 'sidebar-profile-popover-collapsed' : ''}`}
              role="menu"
              aria-label="User account menu"
            >
              <div className="profile-popover-header">
                <span className="user-avatar user-avatar-lg overflow-hidden" >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    userInitials
                  )}
                </span>
                <div className="profile-popover-user-info">
                  <div className="profile-popover-name-row">
                    <b>{displayName}</b>
                    {profile?.is_verified && <span className="profile-role-badge">Verified</span>}
                  </div>
                  <small>{displayEmail}</small>
                </div>
              </div>

              <div className="profile-popover-divider" />

              <div className="profile-popover-menu">
                <Link
                  href="/app/settings"
                  className="profile-popover-item"
                  onClick={() => {
                    setSidebarProfileOpen(false)
                    setMobileOpen(false)
                  }}
                >
                  <UserCircle2 size={16} />
                  <span>Account settings</span>
                </Link>
                <button
                  type="button"
                  className="profile-popover-item profile-signout-item"
                  disabled={logoutMutation.isPending}
                  onClick={handleSignOut}
                >
                  <LogOut size={16} />
                  <span>{logoutMutation.isPending ? 'Signing out…' : 'Sign out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>

    <div className={`dashboard-main ${collapsed ? 'dashboard-main-collapsed' : ''}`}>
      <header className="dashboard-topbar">
        <div className="topbar-left">
          {collapsed && (
            <button
              type="button"
              className="sidebar-expand-topbar-button"
              aria-label="Expand sidebar"
              title="Expand sidebar"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeftOpen size={16} />
              <span>Expand sidebar</span>
            </button>
          )}
          <button className="mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
            <Menu size={19} />
          </button>
          <div className="breadcrumb">
            <span>NanoMailer</span><i>/</i><b>{currentLabel}</b>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="global-search">
            <Search size={16} />
            <input
              ref={searchInputRef}
              aria-label="Search pages and table data"
              aria-autocomplete="list"
              aria-expanded={searchFocused && Boolean(search.trim())}
              aria-controls={searchFocused && search.trim() ? 'workspace-search-results' : undefined}
              placeholder="Search anything..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            <kbd>⌘ K</kbd>
            {searchFocused && search.trim() && (
              <div id="workspace-search-results" className="search-results" role="region" aria-label="Workspace page search results">
                <small>WORKSPACE PAGES</small>
                {searchResults.length ? searchResults.map((item) => <Link key={item.href} href={item.href} onClick={() => setSearch('')}><span>{item.label}</span><span>↗</span></Link>) : <p>No matching pages found.</p>}
              </div>
            )}
          </div>
          <ThemeToggle variant="icon" />
          <button className="topbar-icon-button help-top-button" aria-label="Help center" onClick={() => { window.location.href = '/app/support' }}>
            <CircleHelp size={17} />
          </button>
          <div className="topbar-popover-wrap" ref={notificationsRef}>
            <button className={`topbar-icon-button ${notificationsOpen ? 'topbar-icon-active' : ''}`} aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}>
              <Bell size={17} />
              <i />
            </button>
            {notificationsOpen && (
              <div className="topbar-popover notification-popover">
                <div>
                  <b>Notifications</b>
                  <button onClick={() => setNotificationsOpen(false)}>Mark all read</button>
                </div>
                <p>
                  <span className="notification-icon"><ShieldBan size={14} /></span>
                  <span><b>Domain needs attention</b><small>mg.nanomailer.net is missing a DKIM record.</small><em>12 minutes ago</em></span>
                </p>
                <p>
                  <span className="notification-icon notification-blue"><Send size={14} /></span>
                  <span><b>Campaign delivered</b><small>November product notes reached 8,420 contacts.</small><em>2 hours ago</em></span>
                </p>
                <Link href="/app/logs" onClick={() => setNotificationsOpen(false)}>View all activity <span>→</span></Link>
              </div>
            )}
          </div>
          <div className="topbar-popover-wrap" ref={topbarProfileRef}>
            <button
              type="button"
              className={`topbar-profile ${profileOpen ? 'topbar-profile-active' : ''}`}
              onClick={() => {
                setProfileOpen(!profileOpen)
                setSidebarProfileOpen(false)
              }}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              title={displayEmail ? `${displayName} (${displayEmail})` : displayName}
            >
              <span className="user-avatar overflow-hidden" >
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  userInitials
                )}
              </span>
              <ChevronDown size={13} className={`topbar-profile-chevron ${profileOpen ? 'topbar-profile-chevron-open' : ''}`} />
            </button>
            {profileOpen && (
              <div className="topbar-popover profile-popover" role="menu" aria-label="User account menu">
                <div className="profile-popover-header">
                  <span className="user-avatar user-avatar-lg overflow-hidden" >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                    ) : (
                      userInitials
                    )}
                  </span>
                  <div className="profile-popover-user-info">
                    <div className="profile-popover-name-row">
                      <b>{displayName}</b>
                      {profile?.is_verified && <span className="profile-role-badge">Verified</span>}
                    </div>
                    <small>{displayEmail}</small>
                  </div>
                </div>

                <div className="profile-popover-divider" />

                <div className="profile-popover-menu">
                  <div className="pt-1 px-0 pb-2">
                    <ThemeToggle variant="segmented" />
                  </div>
                  <Link
                    href="/app/settings"
                    className="profile-popover-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <UserCircle2 size={16} />
                    <span>Account settings</span>
                  </Link>
                  <button
                    type="button"
                    className="profile-popover-item profile-signout-item"
                    disabled={logoutMutation.isPending}
                    onClick={handleSignOut}
                  >
                    <LogOut size={16} />
                    <span>{logoutMutation.isPending ? 'Signing out…' : 'Sign out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* <div className="topbar-popover-wrap" ref={quickCreateRef}>
            <Button className="topbar-create" aria-expanded={quickOpen} onClick={() => setQuickOpen(!quickOpen)}>
              <Plus size={15} /> <span>Quick create</span><ChevronDown size={13} />
            </Button>
            {quickOpen && (
              <div className="quick-create-menu">
                <small>CREATE NEW</small>
                <button onClick={() => runQuickAction('campaign')}><Send size={15} /> Email campaign</button>
                <button onClick={() => runQuickAction('contact')}><ContactRound size={15} /> Add a contact</button>
                <button onClick={() => runQuickAction('key')}><Braces size={15} /> API key</button>
                <button onClick={() => runQuickAction('domain')}><Globe2 size={15} /> Sending domain</button>
                <button onClick={() => runQuickAction('import')}><Blocks size={15} /> Import contacts</button>
              </div>
            )}
          </div> */}
        </div>
      </header>
      <main className="dashboard-content-area">
        {activeWorkspace?.sending_blocked && (
          <div
            className="mb-5 p-4 rounded-[10px] bg-[#fef2f2] dark:bg-[rgba(239,68,68,0.14)] border border-solid border-[#fecaca] dark:border-[rgba(239,68,68,0.35)] text-[#b91c1c] dark:text-[#fca5a5] flex items-start gap-3"
            role="alert"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <div className="text-[13.5px] leading-[1.5]">
              <strong className="font-semibold">Sending is disabled for this account.</strong>{' '}
              {activeWorkspace.sending_blocked_reason ? (
                <span>{activeWorkspace.sending_blocked_reason} </span>
              ) : null}
              <span>Clean your contact list before sending again. Contact support to turn it back on.</span>
            </div>
          </div>
        )}
        <DashboardContent route={routePath} search={search} setSearch={setSearch} onAction={(message) => setNotice(message)} onOpenAction={openAction} completed={completed} onToggleChecklist={toggleChecklist} customRows={customRows} onImportRows={addCustomRows} onCreateRows={addCustomRows} />
      </main>
    </div>
    {dialog && <div className="dialog-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section ref={dialogRef} className="action-dialog" role="dialog" aria-modal="true" aria-labelledby="action-dialog-title"><button className="dialog-close" aria-label="Close dialog" onClick={() => setDialog(null)}><X size={18} /></button>{dialogSuccess ? <div className="dialog-success"><span><Sparkles size={21} /></span><h2 id="action-dialog-title">All set</h2><p>{dialog === 'domain' ? 'Your demo domain verification was queued.' : dialog === 'ticket' ? 'Your demo support request was submitted. No message was sent.' : 'Your demo workspace has been updated.'}</p><button className="button button-primary" onClick={() => setDialog(null)}>Done</button></div> : <><div className="dialog-icon">{dialog === 'key' ? <Braces size={19} /> : dialog === 'domain' ? <Globe2 size={19} /> : dialog === 'ticket' ? <LifeBuoy size={19} /> : <ContactRound size={19} />}</div><div className="eyebrow">DEMO WORKSPACE</div><h2 id="action-dialog-title">{dialog === 'contact' ? 'Add a contact' : dialog === 'key' ? 'Create an API key' : dialog === 'domain' ? 'Add a sending domain' : dialog === 'list' ? 'Create a contact list' : dialog === 'form' ? 'Create a signup form' : dialog === 'ticket' ? 'Create a support ticket' : 'Add a contact attribute'}</h2><p>{dialog === 'contact' ? 'Add a sample subscriber to your audience.' : dialog === 'key' ? 'Create a masked demo credential for your integration.' : dialog === 'domain' ? 'Start domain authentication and verification.' : dialog === 'list' ? 'Create a list to organize your audience.' : dialog === 'form' ? 'Create a reusable signup form for your website.' : dialog === 'ticket' ? 'Tell our team what you need help with.' : 'Add an attribute to describe your contacts.'}</p><form onSubmit={submitAction} className="dialog-form">{dialog === 'contact' && <><label>Name<input placeholder="Jordan Rivera" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'dialog-name-error' : undefined} {...register('name')} />{errors.name && <small id="dialog-name-error" role="alert">{errors.name.message}</small>}</label><label>Email address<input type="email" placeholder="jordan@company.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'dialog-email-error' : undefined} {...register('email')} />{errors.email && <small id="dialog-email-error" role="alert">{errors.email.message}</small>}</label></>}{(dialog === 'key' || dialog === 'list' || dialog === 'form' || dialog === 'attribute') && <label>{dialog === 'key' ? 'Key name' : dialog === 'list' ? 'List name' : dialog === 'form' ? 'Form name' : 'Attribute name'}<input placeholder={dialog === 'key' ? 'Production · Core API' : dialog === 'list' ? 'Product updates' : dialog === 'form' ? 'Newsletter signup' : 'Lifecycle stage'} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'dialog-name-error' : undefined} {...register('name')} />{errors.name && <small id="dialog-name-error" role="alert">{errors.name.message}</small>}</label>}{dialog === 'domain' && <label>Sending domain<input placeholder="mail.yourcompany.com" aria-invalid={Boolean(errors.domain)} aria-describedby={errors.domain ? 'dialog-domain-error' : undefined} {...register('domain')} />{errors.domain && <small id="dialog-domain-error" role="alert">{errors.domain.message}</small>}</label>}{dialog === 'ticket' && <><label>Your name<input placeholder="Alex Morgan" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'dialog-name-error' : undefined} {...register('name')} />{errors.name && <small id="dialog-name-error" role="alert">{errors.name.message}</small>}</label><label>Email address<input type="email" placeholder="you@company.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'dialog-email-error' : undefined} {...register('email')} />{errors.email && <small id="dialog-email-error" role="alert">{errors.email.message}</small>}</label><label>How can we help?<textarea rows={4} placeholder="Describe what you need help with…" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'dialog-message-error' : undefined} {...register('message')} />{errors.message && <small id="dialog-message-error" role="alert">{errors.message.message}</small>}</label></>}<button type="submit" className="button button-primary dialog-submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : dialog === 'contact' ? 'Add contact' : dialog === 'key' ? 'Create key' : dialog === 'domain' ? 'Continue to DNS setup' : dialog === 'list' ? 'Create list' : dialog === 'form' ? 'Create form' : dialog === 'ticket' ? 'Submit ticket' : 'Add attribute'}</button><span className="dialog-demo-note">No data is sent to an external service.</span></form></>}</section></div>}
    <CreateWorkspaceModal
      isOpen={createWorkspaceOpen}
      onClose={() => setCreateWorkspaceOpen(false)}
      onCreated={async (wsId, wsName) => {
        setCreateWorkspaceOpen(false)
        if (wsId) {
          authToken.setWorkspaceId(wsId)
          setActiveWorkspaceId(wsId)
        }
        await refetchWorkspaces()
        await queryClient.invalidateQueries()
        setNotice(`Workspace "${wsName}" created and activated.`)
      }}
    />
    {notice && (() => {
      const isWarn = notice.startsWith('warning:')
      const displayMsg = isWarn ? notice.slice('warning:'.length).trim() : notice
      return (
        <div
          className={`toast-message ${isWarn ? 'border-[#fde68a] dark:border-[rgba(245,158,11,0.4)] bg-[#fffbeb] dark:bg-[#1f1708] text-[#92400e] dark:text-[#fbbf24]' : ''}`}
          role={isWarn ? 'alert' : 'status'}
        >
          <span className={`toast-check ${isWarn ? 'bg-amber-500 text-white' : ''}`}>
            {isWarn ? '!' : '✓'}
          </span>
          {displayMsg}
          <button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={14} /></button>
        </div>
      )
    })()}
  </div>
}
