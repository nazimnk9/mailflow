'use client'

import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from '@/components/solar-icons'
import { StatusBadge } from '@/components/status-badge'
import { ProfileSettingsSkeleton } from '@/components/skeleton-loader'
import { WorkspaceSettingsPanel } from '@/components/workspace-settings-panel'
import { formatApiErrorMessage } from '@/lib/api-client'
import {
  useDeleteAvatarMutation,
  useProfileQuery,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
} from '@/lib/hooks/use-auth-mutations'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024 // 2 MB
const ALLOWED_AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

function getInitials(name?: string | null, email?: string | null): string {
  const cleanName = (name || '').trim()
  if (cleanName) {
    const parts = cleanName.split(/\s+/)
    if (parts.length >= 2) {
      return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
    }
    return cleanName.slice(0, 2).toUpperCase()
  }
  const cleanEmail = (email || '').trim()
  return cleanEmail ? cleanEmail.slice(0, 2).toUpperCase() : 'U'
}

export function SettingsPage({
  route,
  selectedTab,
  setSelectedTab,
  onAction,
  saved,
  setSaved,
  showPassword,
  setShowPassword,
}: {
  route: string
  selectedTab: string
  setSelectedTab: (value: string) => void
  onAction: (message: string) => void
  saved: boolean
  setSaved: (value: boolean) => void
  showPassword: boolean
  setShowPassword: (value: boolean) => void
}) {
  const tabs = ['Profile', 'Company', 'Workspace', 'Security', 'Notifications']
  const routeSub = route.split('/')[1] === 'settings' ? route.split('/')[2] : undefined
  const active = routeSub
    ? routeSub.toLowerCase() === 'team'
      ? 'Workspace'
      : routeSub[0].toUpperCase() + routeSub.slice(1)
    : selectedTab === 'Team'
      ? 'Workspace'
      : selectedTab

  const selectTab = (item: string) => {
    setSelectedTab(item)
    if (item !== 'Profile') window.history.replaceState(null, '', `/app/settings/${item.toLowerCase()}`)
    else window.history.replaceState(null, '', '/app/settings')
  }

  // Live Profile Query & Mutations
  const {
    data: profileRes,
    isLoading: profileLoading,
    isError: profileIsError,
    error: profileError,
    refetch: refetchProfile,
  } = useProfileQuery()

  const updateProfileMutation = useUpdateProfileMutation()
  const uploadAvatarMutation = useUploadAvatarMutation()
  const deleteAvatarMutation = useDeleteAvatarMutation()

  const profile = profileRes?.data

  // Form state synced with live profile
  const [isEditing, setIsEditing] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [companyName, setCompanyName] = useState('NanoMailer')
  const [companyTimezone, setCompanyTimezone] = useState('America/Los_Angeles')
  const [draftCompanyName, setDraftCompanyName] = useState('NanoMailer')
  const [draftCompanyTimezone, setDraftCompanyTimezone] = useState('America/Los_Angeles')
  const [formError, setFormError] = useState<string | null>(null)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [removeAvatarModalOpen, setRemoveAvatarModalOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!removeAvatarModalOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleteAvatarMutation.isPending) {
        setRemoveAvatarModalOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [removeAvatarModalOpen, deleteAvatarMutation.isPending])

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhoneNumber(profile.phone_number || '')
    }
  }, [profile])

  const startEditing = () => {
    setFormError(null)
    setSaved(false)
    if (active === 'Profile' && profile) {
      setFullName(profile.full_name || '')
      setPhoneNumber(profile.phone_number || '')
    } else if (active === 'Company') {
      setDraftCompanyName(companyName)
      setDraftCompanyTimezone(companyTimezone)
    }
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setFormError(null)
    if (profile) {
      setFullName(profile.full_name || '')
      setPhoneNumber(profile.phone_number || '')
    }
    setDraftCompanyName(companyName)
    setDraftCompanyTimezone(companyTimezone)
    setIsEditing(false)
  }

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setFormError(null)
    setSaved(false)

    if (active === 'Company') {
      if (!draftCompanyName.trim()) {
        setFormError('Workspace name is required.')
        return
      }
      setCompanyName(draftCompanyName.trim())
      setCompanyTimezone(draftCompanyTimezone)
      setIsEditing(false)
      setSaved(true)
      onAction('Company settings saved.')
      return
    }

    if (active !== 'Profile') {
      setSaved(true)
      onAction(`${active} settings saved.`)
      return
    }

    if (!fullName.trim()) {
      setFormError('Full name is required.')
      return
    }

    try {
      const res = await updateProfileMutation.mutateAsync({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim() || null,
      })
      setIsEditing(false)
      setSaved(true)
      onAction(res?.message || 'Profile updated.')
    } catch (err: any) {
      setFormError(formatApiErrorMessage(err, 'Failed to update profile.'))
    }
  }

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setAvatarError(null)

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarError('Upload a PNG, JPG, GIF or WebP image.')
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Avatar image must be 2 MB or smaller.')
      return
    }

    try {
      const res = await uploadAvatarMutation.mutateAsync(file)
      onAction(res?.message || 'Profile picture updated.')
    } catch (err: any) {
      setAvatarError(formatApiErrorMessage(err, 'Failed to upload profile picture.'))
    }
  }

  const handleDeleteAvatar = async () => {
    setAvatarError(null)
    try {
      const res = await deleteAvatarMutation.mutateAsync()
      setRemoveAvatarModalOpen(false)
      onAction(res?.message || 'Profile picture removed.')
    } catch (err: any) {
      setAvatarError(formatApiErrorMessage(err, 'Failed to remove profile picture.'))
    }
  }

  const initials = getInitials(profile?.full_name || fullName, profile?.email)
  const isBusy =
    updateProfileMutation.isPending ||
    uploadAvatarMutation.isPending ||
    deleteAvatarMutation.isPending

  return (
    <>
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">
            WORKSPACE <span>/</span> SETTINGS
          </div>
          <h1>Account settings</h1>
          <p>Manage your personal profile, avatar, workspace details, and preferences.</p>
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {tabs.map((item) => (
            <button
              type="button"
              className={active.toLowerCase() === item.toLowerCase() ? 'active' : ''}
              key={item}
              onClick={() => {
                setFormError(null)
                setAvatarError(null)
                setSaved(false)
                setIsEditing(false)
                selectTab(item)
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <section className="settings-form-card">
          <div className="settings-form-heading">
            <div>
              <h2>{active} settings</h2>
              <p>
                {active === 'Profile'
                  ? 'Update your display name, phone number, and profile picture.'
                  : 'Only administrators can update workspace-wide settings.'}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {saved && (
                <span className="settings-saved">
                  <Check size={13} /> Saved
                </span>
              )}
              {(active === 'Profile' || active === 'Company') &&
                !isEditing &&
                !(active === 'Profile' && (profileLoading || (profileIsError && !profile))) && (
                  <button
                    type="button"
                    className="settings-edit-icon-btn"
                    onClick={startEditing}
                    aria-label={`Edit ${active.toLowerCase()} settings`}
                    title={`Edit ${active.toLowerCase()} settings`}
                  >
                    <Pencil size={15} />
                  </button>
                )}
            </div>
          </div>

          {active === 'Profile' ? (
            profileLoading ? (
              <ProfileSettingsSkeleton />
            ) : profileIsError && !profile ? (
              <div className="transactional-error-banner" role="alert">
                <AlertCircle size={18} />
                <div className="error-body">
                  <strong>Could not load profile:</strong>
                  <p>{formatApiErrorMessage(profileError, 'Failed to fetch user profile.')}</p>
                </div>
                <button
                  type="button"
                  className="button button-secondary button-sm"
                  onClick={() => refetchProfile()}
                >
                  <RefreshCw size={13} /> Retry
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Avatar Management Card */}
                <div className="settings-avatar-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div className="settings-avatar-circle">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={profile.full_name || 'Profile avatar'}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span>{initials}</span>
                      )}
                    </div>

                    <div>
                      <strong className="settings-avatar-title">
                        Profile picture
                      </strong>
                      <small className="settings-avatar-subtitle">
                        PNG, JPG, GIF or WebP, up to 2 MB.
                      </small>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/gif,image/webp"
                      style={{ display: 'none' }}
                      onChange={handleAvatarFileChange}
                    />
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={uploadAvatarMutation.isPending || deleteAvatarMutation.isPending}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploadAvatarMutation.isPending ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Uploading…</span>
                        </>
                      ) : (
                        <>
                          {profile?.avatar_url ? <Camera size={14} /> : <Upload size={14} />}
                          <span>{profile?.avatar_url ? 'Change photo' : 'Upload photo'}</span>
                        </>
                      )}
                    </button>

                    {profile?.avatar_url && (
                      <button
                        type="button"
                        className="button button-secondary"
                        style={{ color: '#dc2626', borderColor: '#fecaca' }}
                        disabled={uploadAvatarMutation.isPending || deleteAvatarMutation.isPending}
                        onClick={() => {
                          setAvatarError(null)
                          setRemoveAvatarModalOpen(true)
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                {avatarError && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '9px 12px',
                      backgroundColor: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: '8px',
                      color: '#b91c1c',
                      fontSize: '13px',
                    }}
                  >
                    <AlertCircle size={15} />
                    <span>{avatarError}</span>
                  </div>
                )}

                {formError && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '9px 12px',
                      backgroundColor: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: '8px',
                      color: '#b91c1c',
                      fontSize: '13px',
                    }}
                  >
                    <AlertCircle size={15} />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Profile Details (View mode) or Form (Edit mode) */}
                {isEditing ? (
                  <form onSubmit={handleSaveProfile} className="settings-fields">
                    <label>
                      Full name *
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value)
                          setSaved(false)
                        }}
                        placeholder="Jane A. Doe"
                        disabled={updateProfileMutation.isPending}
                        autoFocus
                        required
                      />
                    </label>

                    <label>
                      Phone number
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => {
                          setPhoneNumber(e.target.value)
                          setSaved(false)
                        }}
                        placeholder="+8801712345678"
                        disabled={updateProfileMutation.isPending}
                      />
                    </label>

                    <label>
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>Email address</span>
                        {profile?.is_verified && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: '#15803d',
                            }}
                          >
                            <CheckCircle2 size={12} /> Verified
                          </span>
                        )}
                      </span>
                      <input type="email" value={profile?.email || ''} readOnly disabled />
                    </label>

                    {profile?.created_at && (
                      <label>
                        Member since
                        <input
                          type="text"
                          value={new Date(profile.created_at).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                          readOnly
                          disabled
                        />
                      </label>
                    )}

                    <div className="settings-edit-actions">
                      <button
                        type="button"
                        className="button button-secondary"
                        disabled={updateProfileMutation.isPending}
                        onClick={cancelEditing}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="button button-primary"
                        disabled={isBusy}
                      >
                        {updateProfileMutation.isPending ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            <span>Saving…</span>
                          </>
                        ) : (
                          <>
                            <Check size={14} />
                            <span>Save changes</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="settings-readonly-grid">
                    <div className="settings-readonly-item">
                      <span className="settings-readonly-label">Full name</span>
                      <span className="settings-readonly-value">{profile?.full_name || '—'}</span>
                    </div>

                    <div className="settings-readonly-item">
                      <span className="settings-readonly-label">Phone number</span>
                      <span className="settings-readonly-value">
                        {profile?.phone_number || 'Not provided'}
                      </span>
                    </div>

                    <div className="settings-readonly-item">
                      <span
                        className="settings-readonly-label"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                      >
                        <span>Email address</span>
                        {profile?.is_verified && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: '#15803d',
                            }}
                          >
                            <CheckCircle2 size={12} /> Verified
                          </span>
                        )}
                      </span>
                      <span className="settings-readonly-value">{profile?.email || '—'}</span>
                    </div>

                    {profile?.created_at && (
                      <div className="settings-readonly-item">
                        <span className="settings-readonly-label">Member since</span>
                        <span className="settings-readonly-value">
                          {new Date(profile.created_at).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          ) : active === 'Workspace' ? (
            <WorkspaceSettingsPanel onAction={onAction} />
          ) : active === 'Security' ? (
            <div className="settings-fields">
              <label>
                Current password
                <span className="settings-password">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value="••••••••••••"
                    readOnly
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
              </label>
              <div className="security-setting">
                <span>
                  <b>Two-factor authentication</b>
                  <small>Add another layer of protection to your account.</small>
                </span>
                <button
                  type="button"
                  className="toggle-switch"
                  aria-label="Toggle two-factor authentication"
                  onClick={(event) => {
                    event.currentTarget.classList.toggle('toggle-on')
                    onAction('Two-factor setting updated.')
                  }}
                >
                  <i />
                </button>
              </div>
              <div className="security-setting">
                <span>
                  <b>Active sessions</b>
                  <small>Current authenticated session on this browser.</small>
                </span>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => onAction('Session is protected with HttpOnly refresh tokens.')}
                >
                  Review sessions <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ) : active === 'Notifications' ? (
            <div className="settings-fields">
              {[
                ['Campaign reports', 'Weekly summaries for your campaigns'],
                ['Delivery alerts', 'Important bounce or reputation changes'],
                ['Workspace updates', 'Product changes and new features'],
              ].map(([title, note]) => (
                <div className="security-setting" key={title}>
                  <span>
                    <b>{title}</b>
                    <small>{note}</small>
                  </span>
                  <button
                    type="button"
                    className="toggle-switch toggle-on"
                    aria-label={`Toggle ${title}`}
                    onClick={(event) => {
                      event.currentTarget.classList.toggle('toggle-on')
                      onAction(`${title} preference updated.`)
                    }}
                  >
                    <i />
                  </button>
                </div>
              ))}
            </div>
          ) : isEditing ? (
            <form onSubmit={handleSaveProfile} className="settings-fields">
              <label>
                Workspace name *
                <input
                  value={draftCompanyName}
                  onChange={(e) => {
                    setDraftCompanyName(e.target.value)
                    setSaved(false)
                  }}
                  autoFocus
                  required
                />
              </label>
              <label>
                Timezone
                <select
                  value={draftCompanyTimezone}
                  onChange={(e) => {
                    setDraftCompanyTimezone(e.target.value)
                    setSaved(false)
                  }}
                >
                  <option value="America/Los_Angeles">Pacific Time (US &amp; Canada)</option>
                  <option value="America/New_York">Eastern Time (US &amp; Canada)</option>
                  <option value="Europe/London">London</option>
                  <option value="Asia/Dhaka">Dhaka (Asia/Dhaka)</option>
                </select>
              </label>
              <div className="settings-edit-actions">
                <button type="button" className="button button-secondary" onClick={cancelEditing}>
                  Cancel
                </button>
                <button type="submit" className="button button-primary">
                  <Check size={14} />
                  <span>Save changes</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="settings-readonly-grid">
              <div className="settings-readonly-item">
                <span className="settings-readonly-label">Workspace name</span>
                <span className="settings-readonly-value">{companyName}</span>
              </div>
              <div className="settings-readonly-item">
                <span className="settings-readonly-label">Timezone</span>
                <span className="settings-readonly-value">
                  {companyTimezone === 'America/Los_Angeles'
                    ? 'Pacific Time (US & Canada)'
                    : companyTimezone === 'America/New_York'
                      ? 'Eastern Time (US & Canada)'
                      : companyTimezone === 'Europe/London'
                        ? 'London'
                        : 'Dhaka (Asia/Dhaka)'}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Remove Avatar Confirmation Modal */}
      {removeAvatarModalOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteAvatarMutation.isPending) {
              setRemoveAvatarModalOpen(false)
            }
          }}
        >
          <section
            className="action-dialog action-dialog-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-avatar-title"
            style={{ width: 'min(420px, 100%)', position: 'relative' }}
          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              disabled={deleteAvatarMutation.isPending}
              onClick={() => setRemoveAvatarModalOpen(false)}
              style={{ top: '12px', right: '14px', zIndex: 10 }}
            >
              <X size={18} />
            </button>

            <div className="dialog-icon" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
              <Trash2 size={19} />
            </div>
            <div className="eyebrow" style={{ color: '#dc2626' }}>
              REMOVE AVATAR
            </div>
            <h2 id="remove-avatar-title">Remove profile picture</h2>
            <p>
              Are you sure you want to remove your profile picture? Your workspace avatar will
              revert to your initials.
            </p>

            {avatarError && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 12px',
                  marginTop: '12px',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  color: '#b91c1c',
                  fontSize: '13px',
                }}
              >
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{avatarError}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '9px', marginTop: '18px' }}>
              <button
                type="button"
                className="button button-secondary"
                style={{ flex: 1 }}
                disabled={deleteAvatarMutation.isPending}
                onClick={() => setRemoveAvatarModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger"
                style={{ flex: 1 }}
                disabled={deleteAvatarMutation.isPending}
                onClick={handleDeleteAvatar}
              >
                {deleteAvatarMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Removing…</span>
                  </>
                ) : (
                  <span>Remove</span>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
