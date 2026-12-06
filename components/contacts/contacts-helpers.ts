export interface ContactsManagementProps {
  route?: string
  onAction: (message: string) => void
}

export type ContactTab = 'contacts' | 'tags'

export interface AttributePair {
  id: string
  key: string
  value: string
}

export function safeRenderText(val: unknown, fallback = ''): string {
  if (val === null || val === undefined) return fallback
  if (typeof val === 'string') return val
  if (typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>
    if (typeof obj.name === 'string') return obj.name
    if (typeof obj.title === 'string') return obj.title
    if (typeof obj.email === 'string') return obj.email
    if (typeof obj.message === 'string') return obj.message
    return fallback
  }
  return fallback
}

export function attributesToPairs(attrs?: Record<string, unknown> | null): AttributePair[] {
  if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs)) return []
  return Object.entries(attrs).map(([key, val], idx) => ({
    id: `attr_${idx}_${Date.now()}`,
    key,
    value: val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val),
  }))
}

export function pairsToAttributes(pairs: AttributePair[]): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  pairs.forEach((p) => {
    const k = p.key.trim()
    if (!k) return
    const raw = p.value.trim()
    if (raw === 'true') result[k] = true
    else if (raw === 'false') result[k] = false
    else if (raw !== '' && !Number.isNaN(Number(raw)) && /^-?\d+(\.\d+)?$/.test(raw)) {
      result[k] = Number(raw)
    } else {
      result[k] = p.value
    }
  })
  return result
}
