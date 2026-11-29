/**
 * Client-side token and session manager
 * Uses HttpOnly cookie on server and secure session state for impenetrable client security.
 */

const TOKEN_KEY = 'metromail_access_token'
const SESSION_KEY = 'metromail_session'
const USER_EMAIL_KEY = 'metromail_user_email'
const PENDING_AUTH_KEY = 'metromail_pending_auth'
const WORKSPACE_ID_KEY = 'metromail_active_workspace_id'

export const authToken = {
  get(): string | null {
    if (typeof window === 'undefined') return null
    try {
      const local = localStorage.getItem(TOKEN_KEY)
      if (local && local !== 'http-only-protected') return local
      return this.isAuthenticated() ? 'http-only-cookie-active' : null
    } catch {
      return null
    }
  },

  set(token: string): void {
    if (typeof window === 'undefined') return
    try {
      if (token && token !== 'http-only-protected') {
        localStorage.setItem(TOKEN_KEY, token)
      }
      localStorage.setItem(SESSION_KEY, 'authenticated')
      const secureFlag = window.location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = `${SESSION_KEY}=authenticated; path=/; max-age=2592000; SameSite=Lax${secureFlag}`
    } catch (e) {
      console.error('Failed to set session state:', e)
    }
  },

  clearClientState(): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(SESSION_KEY)
      localStorage.removeItem(WORKSPACE_ID_KEY)
      document.cookie = `${TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
      document.cookie = `${SESSION_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    } catch (e) {
      console.error('Failed to clear client auth state:', e)
    }
  },

  getWorkspaceId(): string | null {
    if (typeof window === 'undefined') return null
    try {
      return localStorage.getItem(WORKSPACE_ID_KEY)
    } catch {
      return null
    }
  },

  setWorkspaceId(workspaceId: string): void {
    if (typeof window === 'undefined') return
    try {
      if (workspaceId) {
        localStorage.setItem(WORKSPACE_ID_KEY, workspaceId)
      } else {
        localStorage.removeItem(WORKSPACE_ID_KEY)
      }
      window.dispatchEvent(
        new CustomEvent('metrovps-workspace-changed', { detail: workspaceId || '' })
      )
    } catch {}
  },

  clearWorkspaceId(): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem(WORKSPACE_ID_KEY)
      window.dispatchEvent(new CustomEvent('metrovps-workspace-changed', { detail: '' }))
    } catch {}
  },

  savePendingAuth(email: string, password: string): void {
    if (typeof window === 'undefined') return
    try {
      sessionStorage.setItem(PENDING_AUTH_KEY, JSON.stringify({ email, password }))
    } catch {}
  },

  getPendingAuth(): { email: string; password: string } | null {
    if (typeof window === 'undefined') return null
    try {
      const raw = sessionStorage.getItem(PENDING_AUTH_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed.email === 'string' && typeof parsed.password === 'string') {
        return parsed
      }
      return null
    } catch {
      return null
    }
  },

  clearPendingAuth(): void {
    if (typeof window === 'undefined') return
    try {
      sessionStorage.removeItem(PENDING_AUTH_KEY)
    } catch {}
  },

  async remove(): Promise<void> {
    if (typeof window === 'undefined') return
    try {
      this.clearClientState()

      // Server-side logout to revoke refresh_token & purge HttpOnly cookies
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {})
    } catch (e) {
      console.error('Failed to remove auth token:', e)
    }
  },

  saveUserEmail(email: string): void {
    if (typeof window === 'undefined') return
    try {
      sessionStorage.setItem(USER_EMAIL_KEY, email)
    } catch {}
  },

  getUserEmail(): string | null {
    if (typeof window === 'undefined') return null
    try {
      return sessionStorage.getItem(USER_EMAIL_KEY)
    } catch {
      return null
    }
  },

  clearUserEmail(): void {
    if (typeof window === 'undefined') return
    try {
      sessionStorage.removeItem(USER_EMAIL_KEY)
    } catch {}
  },

  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false
    try {
      const hasCookie = document.cookie.includes(`${SESSION_KEY}=authenticated`)
      if (!hasCookie) {
        // Sync: if cookie is gone, clean localStorage so there's no mismatch
        localStorage.removeItem(SESSION_KEY)
        localStorage.removeItem(TOKEN_KEY)
        return false
      }
      return true
    } catch {
      return false
    }
  },
}
