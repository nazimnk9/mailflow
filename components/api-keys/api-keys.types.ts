export interface ApiKeysManagementProps {
  route?: string
  onAction: (message: string) => void
  initialCreateOpen?: boolean
}

export type ExpiryOption = '30d' | '90d' | '1y' | 'never'
export type SectionTab = 'keys' | 'smtp' | 'quickstart'
export type CodeLanguage = 'cURL' | 'Node.js' | 'Python'

export function getInitialApiKeysTab(r: string): SectionTab {
  if (r.includes('smtp')) return 'smtp'
  if (r.includes('quickstart') || r.includes('docs')) return 'quickstart'
  return 'keys'
}
