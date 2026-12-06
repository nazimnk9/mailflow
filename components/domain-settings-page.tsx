'use client'

import { useState, useMemo } from 'react'
import {
  Settings,
  Globe2,
  ShieldCheck,
  Check,
  Copy,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  Trash2,
  Radio,
  ExternalLink,
  Key,
  Server,
  FileCheck,
  ArrowRight,
  RefreshCw,
} from '@/components/solar-icons'
import { StatusBadge } from '@/components/status-badge'
import { useDomainsQuery } from '@/lib/hooks/use-domains-query'

type Props = {
  onAction: (message: string) => void
}

export function DomainSettingsPage({ onAction }: Props) {
  const { data: domainsResponse } = useDomainsQuery()
  const liveDomains = domainsResponse?.data ?? []
  const availableDomains =
    liveDomains.length > 0
      ? liveDomains
      : [
          { id: '1', name: 'mail.nanomailer.com', is_verified: true },
          { id: '2', name: 'updates.nanomailer.com', is_verified: true },
          { id: '3', name: 'mg.nanomailer.net', is_verified: false },
        ]

  const [selectedDomainName, setSelectedDomainName] = useState(availableDomains[0]?.name || 'mail.nanomailer.com')
  const activeDomain = availableDomains.find((d) => d.name === selectedDomainName) || availableDomains[0]

  // General settings state
  const [sendingRegion, setSendingRegion] = useState('us-east-1')
  const [dkimSelector, setDkimSelector] = useState('k1')
  const [customTrackingSubdomain, setCustomTrackingSubdomain] = useState('email')

  // Tracking & delivery settings state
  const [openTracking, setOpenTracking] = useState(true)
  const [clickTracking, setClickTracking] = useState<'all' | 'html-only' | 'disabled'>('all')
  const [unsubscribeHandling, setUnsubscribeHandling] = useState(true)
  const [dkimSigning, setDkimSigning] = useState(true)
  const [tlsEnforcement, setTlsEnforcement] = useState<'opportunistic' | 'mandatory'>('opportunistic')

  // Credentials visibility
  const [showPassword, setShowPassword] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const copyText = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(fieldName)
      setTimeout(() => setCopiedField(null), 2000)
      onAction(`Copied ${fieldName} to clipboard.`)
    } catch {
      onAction('Clipboard access unavailable.')
    }
  }

  const handleSaveSettings = () => {
    onAction(`Domain settings for ${selectedDomainName} successfully saved.`)
  }

  const handleDeleteDomain = () => {
    setIsDeleting(false)
    onAction(`Domain ${selectedDomainName} removed from workspace.`)
  }

  return (
    <>
      <div className="page-heading-row">
        <div>
          <div className="page-eyebrow">DELIVERABILITY <span>/</span> DOMAIN SETTINGS</div>
          <h1>Domain settings</h1>
          <p>Configure tracking, DKIM signing, TLS enforcement, and credentials for your sending domains.</p>
        </div>
        <div className="page-heading-actions">
          <button className="button button-primary" onClick={handleSaveSettings}>
            <Check size={14} /> Save domain settings
          </button>
        </div>
      </div>

      {/* Domain Switcher Card */}
      <section className="dashboard-panel py-4 px-5 mb-5" >
        <div className="flex items-center justify-between flex-wrap gap-3.5">
          <div className="flex items-center gap-3">
            <span
              className={`${`table-row-avatar ${
                activeDomain?.is_verified ? 'avatar-domain' : 'avatar-suppression'
              }`} w-9 h-9`}
              
            >
              <Globe2 size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <b className="text-[16px] text-[#1e293b] dark:text-[#f8fafc] font-mono">
                  {activeDomain?.name}
                </b>
                <StatusBadge status={activeDomain?.is_verified ? 'Verified' : 'Action needed'} />
              </div>
              <small className="text-[#64748b] dark:text-[#94a3b8] text-[13px]">
                {activeDomain?.is_verified
                  ? 'Authenticated with SPF, DKIM & DMARC'
                  : 'DNS authentication verification in progress'}
              </small>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[13px] font-[650] text-[#475569] dark:text-[#cbd5e1]">Select Domain:</span>
            <select
              value={selectedDomainName}
              onChange={(e) => setSelectedDomainName(e.target.value)}
              className="range-select min-w-[220px]"
              
            >
              {availableDomains.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.is_verified ? 'Verified' : 'Pending'})
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Settings Grid */}
      <div className="flex flex-col gap-5">
        {/* Section 1: General Settings */}
        <section className="dashboard-panel py-[22px] px-6" >
          <div className="panel-heading mb-4" >
            <div>
              <h2>General Domain Configuration</h2>
              <p>Routing infrastructure, DKIM selector, and custom tracking subdomain</p>
            </div>
          </div>

          <div className="builder-fields grid grid-cols-[repeat(2,_1fr)] gap-4" >
            <label>
              Sending Node &amp; Region
              <select
                value={sendingRegion}
                onChange={(e) => setSendingRegion(e.target.value)}
              >
                <option value="us-east-1">US East (N. Virginia) · Tier-1 Node</option>
                <option value="eu-west-1">EU West (Frankfurt) · GDPR Compliant</option>
                <option value="ap-southeast-1">Asia Pacific (Singapore) · Low Latency</option>
              </select>
            </label>

            <label>
              DKIM Key Selector
              <input
                type="text"
                value={dkimSelector}
                onChange={(e) => setDkimSelector(e.target.value)}
                placeholder="e.g. k1 or mail"
              />
              <small className="text-[#64748b] dark:text-[#94a3b8]">
                Used in DNS: <code>{dkimSelector}._domainkey.{selectedDomainName}</code>
              </small>
            </label>

            <label style={{ gridColumn: '1/-1' }}>
              Custom Tracking Subdomain
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customTrackingSubdomain}
                  onChange={(e) => setCustomTrackingSubdomain(e.target.value)}
                  className="max-w-[180px]"
                />
                <span className="font-mono text-[#64748b] dark:text-[#94a3b8] text-[14px]">
                  .{selectedDomainName}
                </span>
                <span className="inline-flex items-center gap-1 ml-2 text-[13px] text-[#15803d] dark:text-[#6ee7b7]">
                  <Check size={14} /> CNAME Configured
                </span>
              </div>
              <small className="text-[#64748b] dark:text-[#94a3b8] mt-1">
                Branded link wrapping domain preserves recipient trust for opens and clicks.
              </small>
            </label>
          </div>
        </section>

        {/* Section 2: Delivery & Tracking Settings */}
        <section className="dashboard-panel py-[22px] px-6" >
          <div className="panel-heading mb-4" >
            <div>
              <h2>Delivery &amp; Engagement Tracking</h2>
              <p>Configure message instrumentation, TLS policies, and DKIM signing</p>
            </div>
          </div>

          <div className="flex flex-col gap-3.5">
            {/* Open Tracking */}
            <div className="toggle-field">
              <span>
                <b>Open Tracking</b>
                <small>Embed a transparent 1x1 tracking pixel to monitor message open rates.</small>
              </span>
              <input
                type="checkbox"
                checked={openTracking}
                onChange={(e) => setOpenTracking(e.target.checked)}
              />
            </div>

            {/* Click Tracking */}
            <div className="toggle-field items-start" >
              <span>
                <b>Click Tracking</b>
                <small>Rewrite hyperlinks in emails to capture recipient engagement.</small>
              </span>
              <select
                value={clickTracking}
                onChange={(e) => setClickTracking(e.target.value as typeof clickTracking)}
                className="w-[180px] h-9 rounded-[6px] border border-solid border-[#cbd5e1] dark:border-[#475569]"
              >
                <option value="all">HTML &amp; Plain Text</option>
                <option value="html-only">HTML Messages Only</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>

            {/* Unsubscribe Handling */}
            <div className="toggle-field">
              <span>
                <b>Automatic Unsubscribe Header &amp; Footer</b>
                <small>Automatically append List-Unsubscribe header conforming to RFC 8058 (One-Click Unsubscribe).</small>
              </span>
              <input
                type="checkbox"
                checked={unsubscribeHandling}
                onChange={(e) => setUnsubscribeHandling(e.target.checked)}
              />
            </div>

            {/* DKIM Signing */}
            <div className="toggle-field">
              <span>
                <b>DKIM Signature Enforcement</b>
                <small>Cryptographically sign every outgoing message with 2048-bit RSA keys.</small>
              </span>
              <input
                type="checkbox"
                checked={dkimSigning}
                onChange={(e) => setDkimSigning(e.target.checked)}
              />
            </div>

            {/* TLS Enforcement */}
            <div className="toggle-field items-start" >
              <span>
                <b>TLS Connection Policy</b>
                <small>Require encrypted transport when relaying mail to external MX hosts.</small>
              </span>
              <select
                value={tlsEnforcement}
                onChange={(e) => setTlsEnforcement(e.target.value as typeof tlsEnforcement)}
                className="w-[180px] h-9 rounded-[6px] border border-solid border-[#cbd5e1] dark:border-[#475569]"
              >
                <option value="opportunistic">Opportunistic TLS</option>
                <option value="mandatory">Enforce TLS Only</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 3: Domain Credentials & Webhook Key */}
        <section className="dashboard-panel py-[22px] px-6" >
          <div className="panel-heading mb-4" >
            <div>
              <h2>Domain Credentials &amp; Webhook Key</h2>
              <p>Credentials dedicated to this sending domain for SMTP and Webhook verification</p>
            </div>
          </div>

          <div className="smtp-configuration grid-cols-[repeat(2,_1fr)]" >
            <div>
              <small>DOMAIN SMTP USERNAME</small>
              <b>postmaster@{selectedDomainName}</b>
              <button
                type="button"
                onClick={() => copyText(`postmaster@${selectedDomainName}`, 'SMTP username')}
              >
                {copiedField === 'SMTP username' ? <Check size={14} color="#15956d" /> : <Copy size={14} />}
              </button>
            </div>

            <div>
              <small>SMTP PASSWORD</small>
              <b>{showPassword ? 'pass_live_8f93kd0923jsd' : '••••••••••••••••••••••••'}</b>
              <div className="inline-flex gap-1.5">
                <button
                  type="button"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => copyText('pass_live_8f93kd0923jsd', 'SMTP password')}
                >
                  {copiedField === 'SMTP password' ? <Check size={14} color="#15956d" /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <div style={{ gridColumn: '1/-1' }}>
              <small>WEBHOOK SIGNING KEY</small>
              <div className="flex items-center justify-between">
                <code className="text-[13px] text-[#334155] dark:text-[#cbd5e1] font-mono">
                  whsec_984f93a82e98124b893a710928e492b19283e740192834b7
                </code>
                <button
                  type="button"
                  onClick={() => copyText('whsec_984f93a82e98124b893a710928e492b19283e740192834b7', 'Webhook key')}
                >
                  {copiedField === 'Webhook key' ? <Check size={14} color="#15956d" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Danger Zone */}
        <section
          className="dashboard-panel py-5 px-6 border-[1.5px] border-solid border-[#fed7d7] dark:border-[rgba(239,68,68,0.35)] bg-[#fffaf0] dark:bg-[rgba(245,158,11,0.14)]"
          
        >
          <div className="flex items-center justify-between flex-wrap gap-3.5">
            <div>
              <b className="text-[#991b1b] dark:text-[#fca5a5] text-[16px]">Delete this sending domain</b>
              <p className="mt-1 mx-0 mb-0 text-[#7f1d1d] dark:text-[#fca5a5] text-[13.5px]">
                Deleting {selectedDomainName} will revoke DKIM verification and reject queued messages for this domain.
              </p>
            </div>
            <button
              type="button"
              className="button button-danger bg-[#ef4444] text-[#fff] border-0 py-0 px-4 min-h-9"
              
              onClick={() => setIsDeleting(true)}
            >
              <Trash2 size={14} /> Delete domain
            </button>
          </div>
        </section>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleting && (
        <div className="dialog-backdrop" onClick={() => setIsDeleting(false)}>
          <div className="dialog-card max-w-[460px]"  onClick={(e) => e.stopPropagation()}>
            <div className="dialog-head">
              <div>
                <h2>Confirm domain deletion</h2>
                <p>Are you sure you want to delete {selectedDomainName}?</p>
              </div>
            </div>
            <p className="text-[14px] text-[#64748b] dark:text-[#94a3b8] my-3.5 mx-0">
              This action cannot be undone. All configured records, webhooks, and routing rules tied to this domain will stop functioning immediately.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setIsDeleting(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger bg-[#ef4444] text-[#fff] border-0"
                
                onClick={handleDeleteDomain}
              >
                Yes, delete domain
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
