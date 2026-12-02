'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileCode,
  FileText,
  Globe2,
  HelpCircle,
  Key,
  Layers3,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  Zap,
} from '@/components/solar-icons'
import { HeroOrbital3DScene, SectionAccent3DScene } from '@/components/marketing/three-scenes'
import { CpaasCodeExplorer, CpaasWorkflowDocs } from '@/components/marketing/cpaas-code-docs'

gsap.registerPlugin(ScrollTrigger)

const DOC_MODULES = [
  {
    step: '01',
    title: 'Workspaces & Scoped API Keys',
    endpoint: 'POST /api/v1/api-keys/create',
    desc: 'Create isolated team workspaces, invite members via email invitations, and generate scoped Bearer keys for production or staging.',
    Icon: Key,
    color: '#2563eb',
  },
  {
    step: '02',
    title: 'Domain & DNS Authentication',
    endpoint: 'POST /api/v1/domains/{id}/verify',
    desc: 'Register your custom sending domain and verify SPF, 2048-bit DKIM, and DMARC TXT records in one click.',
    Icon: Globe2,
    color: '#0ea5e9',
  },
  {
    step: '03',
    title: 'Transactional Mail & SMTP Relay',
    endpoint: 'POST /api/v1/mails/send-mail',
    desc: 'Dispatch OTPs, password resets, and receipts over HTTPS REST or encrypted TLS :587 SMTP with sub-20ms edge routing.',
    Icon: Zap,
    color: '#6366f1',
  },
  {
    step: '04',
    title: 'Contacts, Lists & Campaigns',
    endpoint: 'POST /api/v1/campaigns/create',
    desc: 'Import subscribers into segmented lists, attach reusable templates, and schedule broadcasts with automatic suppression protection.',
    Icon: Layers3,
    color: '#8b5cf6',
  },
  {
    step: '05',
    title: 'Delivery Logs, Stats & Suppressions',
    endpoint: 'GET /api/v1/mails/get-stats',
    desc: 'Inspect queued, delivered, opened, clicked, and bounced events in real time while auto-suppressing hard bounces.',
    Icon: ShieldCheck,
    color: '#10b981',
  },
]

const INTEGRATIONS_LIST = [
  {
    name: 'Node.js / Next.js SDK & Fetch',
    category: 'REST & SSR',
    badge: 'Official Pattern',
    desc: 'Trigger transactional OTPs and receipts directly from Next.js Route Handlers or Express backends using Bearer API keys.',
    snippet: `await fetch("https://api.nanomailer.com/api/v1/mails/send-mail", {\n  method: "POST",\n  headers: { Authorization: "Bearer " + process.env.NANOMAILER_KEY, "Content-Type": "application/json" },\n  body: JSON.stringify({ from: "hi@mail.acme.io", to: user.email, template_id: "tpl_welcome" })\n});`,
    color: '#0ea5e9',
    Icon: Code2,
  },
  {
    name: 'Nodemailer & SMTP :587 Relay',
    category: 'SMTP TLS 1.3',
    badge: 'Drop-In',
    desc: 'Plug NanoMailer into Nodemailer, Laravel Mail, Django, or Rails without changing a single line of application logic.',
    snippet: `nodemailer.createTransport({\n  host: "smtp.nanomailer.com",\n  port: 587,\n  auth: { user: "nanomailer", pass: process.env.NANOMAILER_KEY }\n});`,
    color: '#6366f1',
    Icon: Send,
  },
  {
    name: 'Python / FastAPI & Django',
    category: 'Backend API',
    badge: 'REST v1',
    desc: 'Send verification emails, query delivery stats, and sync contact lists from Python microservices with requests or httpx.',
    snippet: `requests.post(\n  "https://api.nanomailer.com/api/v1/mails/send-mail",\n  headers={"Authorization": f"Bearer {API_KEY}"},\n  json={"from": "otp@mail.acme.io", "to": email, "subject": "Code", "variables": {"otp": "482910"}}\n)`,
    color: '#2563eb',
    Icon: FileCode,
  },
  {
    name: 'DNS Providers (Cloudflare, Route53)',
    category: 'Domain Auth',
    badge: 'Auto Verify',
    desc: 'Publish generated SPF, DKIM, and DMARC records on Cloudflare, AWS Route53, or Namecheap and verify propagation instantly.',
    snippet: `POST /api/v1/domains/{domain_id}/verify\n→ { "spf_verified": true, "dkim_verified": true, "dmarc_verified": true }`,
    color: '#10b981',
    Icon: Globe2,
  },
]

const TEMPLATE_PRESETS = [
  {
    id: 'otp',
    badge: 'TRANSACTIONAL',
    name: 'OTP & Magic Sign-In',
    endpoint: 'POST /api/v1/templates/create',
    subject: 'Your NanoMailer sign-in code: {{otp_code}}',
    variables: ['{{name}}', '{{otp_code}}', '{{expires_minutes}}'],
    previewHtml: `<h2>Hi {{name}},</h2><p>Use code <strong>{{otp_code}}</strong> to sign in. Expires in {{expires_minutes}} minutes.</p>`,
    color: '#0ea5e9',
  },
  {
    id: 'receipt',
    badge: 'BILLING',
    name: 'Invoice & Order Receipt',
    endpoint: 'POST /api/v1/templates/create',
    subject: 'Receipt for Order {{order_id}} · {{amount}}',
    variables: ['{{customer_name}}', '{{order_id}}', '{{amount}}'],
    previewHtml: `<h2>Order {{order_id}} confirmed</h2><p>Thanks {{customer_name}}, your payment of <strong>{{amount}}</strong> was received.</p>`,
    color: '#6366f1',
  },
  {
    id: 'release',
    badge: 'CAMPAIGN',
    name: 'Product Release Broadcast',
    endpoint: 'POST /api/v1/campaigns/create',
    subject: 'Introducing {{feature_name}} in {{workspace}}',
    variables: ['{{first_name}}', '{{feature_name}}', '{{cta_url}}'],
    previewHtml: `<h2>Hello {{first_name}},</h2><p>Explore <strong>{{feature_name}}</strong> live in your workspace today.</p>`,
    color: '#10b981',
  },
]

const RESOURCE_FAQS = [
  {
    q: 'How do I authenticate my sending domain in NanoMailer?',
    a: 'Open Domains in your workspace (or call POST /api/v1/domains/create), add your domain, publish the SPF, DKIM, and DMARC TXT records in your DNS provider, and click Verify.',
    tag: 'Domains & DNS',
  },
  {
    q: 'Can I use one API key for both REST API and SMTP relay?',
    a: 'Yes. Any active scoped API key from /app/api-keys works as your Bearer token for HTTPS REST calls and as your password on smtp.nanomailer.com (port 587, username: nanomailer).',
    tag: 'API & SMTP',
  },
  {
    q: 'How do reusable templates and {{variables}} work?',
    a: 'Create a template once in the Visual/HTML Editor or via POST /api/v1/templates/create with placeholders like {{otp_code}} or {{name}}, then pass template_id and variables when sending.',
    tag: 'Templates',
  },
  {
    q: 'How does NanoMailer protect sender reputation from bounces?',
    a: 'Hard bounces and unsubscribes are automatically recorded in your Suppression List (/api/v1/suppressions), preventing future sends to invalid addresses.',
    tag: 'Deliverability',
  },
  {
    q: 'Can my team collaborate inside one account?',
    a: 'Yes. Workspaces support inviting team members with role-based access so marketers can manage campaigns & templates while engineers manage API keys & logs.',
    tag: 'Workspaces',
  },
]

export function ResourcesCpaasPage({ page }: { page: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [selectedTplId, setSelectedTplId] = useState<string>('otp')
  const [faqFilter, setFaqFilter] = useState<string>('All')

  useEffect(() => {
    const root = wrapRef.current
    if (!root) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // Hero directional split
      gsap.from('.res-hero-copy > *', {
        x: -64,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
      gsap.from('.res-hero-3d', {
        x: 76,
        scale: 0.93,
        opacity: 0,
        duration: 0.88,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })

      // One-by-one scroll-scrubbed cards (Left-to-Right & Right-to-Left)
      const scrollCards = gsap.utils.toArray<HTMLElement>('.res-scroll-card', root)
      scrollCards.forEach((card, idx) => {
        const fromLeft = idx % 2 === 0
        gsap.fromTo(
          card,
          {
            x: fromLeft ? -110 : 110,
            y: 26,
            scale: 0.93,
            rotateY: fromLeft ? 10 : -10,
            transformPerspective: 1000,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotateY: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 95%',
              end: 'top 56%',
              scrub: 0.8,
            },
          }
        )
      })
    }, root)

    return () => ctx.revert()
  }, [page, faqFilter])

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1600)
    } catch {
      // ignore
    }
  }

  const activeTemplate = TEMPLATE_PRESETS.find((t) => t.id === selectedTplId) ?? TEMPLATE_PRESETS[0]
  const faqTags = ['All', 'Domains & DNS', 'API & SMTP', 'Templates', 'Deliverability', 'Workspaces']

  const heroMeta: Record<string, { eyebrow: string; title: string; accent: string; desc: string }> = {
    documentation: {
      eyebrow: 'NANOMAILER DEVELOPER DOCS',
      title: 'Everything you need to',
      accent: 'integrate & ship.',
      desc: 'Step-by-step API guides, SMTP relay setup, DNS verification walkthroughs, and live request examples mapped directly to your NanoMailer workspace.',
    },
    integrations: {
      eyebrow: 'SDK, SMTP & STACK INTEGRATIONS',
      title: 'Connect NanoMailer to',
      accent: 'your existing stack.',
      desc: 'Integrate via HTTPS REST API, encrypted TLS :587 SMTP relay, or automated DNS verification across Node.js, Python, PHP, and cloud frameworks.',
    },
    'email-templates': {
      eyebrow: 'DYNAMIC TEMPLATE STUDIO',
      title: 'Build reusable templates with',
      accent: 'live {{variables}}.',
      desc: 'Design responsive transactional and campaign templates once, preview variable substitution, and trigger them by template ID.',
    },
    faq: {
      eyebrow: 'HELP CENTER & KNOWLEDGE BASE',
      title: 'Answers for developers &',
      accent: 'growth teams.',
      desc: 'Learn how domain authentication, scoped API keys, suppression protection, and multi-workspace collaboration work in NanoMailer.',
    },
  }

  const meta = heroMeta[page] ?? heroMeta.documentation

  return (
    <div ref={wrapRef} className="resources-cpaas-shell">
      {/* Zoho CPaaS-Style Hero with Interactive Three.js 3D Scene */}
      <section className="hero-section res-cpaas-hero">
        <div className="hero-copy res-hero-copy">
          <div className="eyebrow-pill">
            <Sparkles size={13} /> {meta.eyebrow}
          </div>
          <h1>
            {meta.title} <span>{meta.accent}</span>
          </h1>
          <p>{meta.desc}</p>
          <div className="hero-protocol-pills">
            <span>POST /v1/mails/send-mail</span>
            <span>POST /v1/domains/verify</span>
            <span>SMTP :587 TLS</span>
            <span>GET /v1/mails/get-stats</span>
          </div>
          <div className="hero-actions">
            <Link href="/signup" className="button button-primary button-large">
              Get API Key Free <ArrowRight size={16} />
            </Link>
            <Link href="/app/overview" className="button button-secondary button-large">
              Open Workspace <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="hero-product hero-3d-showcase res-hero-3d">
          {page === 'documentation' ? (
            <HeroOrbital3DScene />
          ) : (
            <div className="res-3d-panel-card">
              <SectionAccent3DScene
                variant={page === 'integrations' ? 'cube' : page === 'faq' ? 'shield' : 'network'}
              />
              <div className="res-3d-panel-meta">
                <b>
                  {page === 'integrations'
                    ? 'REST + SMTP + DNS Pipeline'
                    : page === 'email-templates'
                      ? 'Dynamic {{Variable}} Renderer'
                      : 'Verified Trust & Support'}
                </b>
                <small>Interactive Three.js 3D Infrastructure Model</small>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Page-Specific Zoho CPaaS-Style Content & Scroll Choreography */}
      {page === 'documentation' && (
        <>
          <CpaasCodeExplorer />
          <section className="res-modules-section">
            <div className="section-heading">
              <div className="eyebrow">CORE APPLICATION MODULES</div>
              <h2>
                Understand every module <span>inside NanoMailer.</span>
              </h2>
              <p>Scroll through each documented capability to see how the dashboard and REST API work together.</p>
            </div>
            <div className="res-modules-list">
              {DOC_MODULES.map(({ step, title, endpoint, desc, Icon, color }) => (
                <article key={step} className="res-scroll-card res-module-card">
                  <div className="res-module-left">
                    <span className="service-order-num">{step}</span>
                    <span className="nav-mega-icon" style={{ backgroundColor: `${color}18`, color }}>
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{desc}</p>
                    </div>
                  </div>
                  <code className="cpaas-step-endpoint">{endpoint}</code>
                </article>
              ))}
            </div>
          </section>
          <CpaasWorkflowDocs />
        </>
      )}

      {page === 'integrations' && (
        <>
          <section className="res-modules-section">
            <div className="section-heading">
              <div className="eyebrow">SDK &amp; PROTOCOL CONNECTORS</div>
              <h2>
                Copy-ready integration <span>for every runtime.</span>
              </h2>
              <p>Scroll through our REST API, SMTP relay, and DNS connectors built for production teams.</p>
            </div>
            <div className="res-integrations-grid">
              {INTEGRATIONS_LIST.map((item) => {
                const Icon = item.Icon
                return (
                  <article key={item.name} className="res-scroll-card res-integration-card">
                    <div className="res-int-head">
                      <div className="res-int-title">
                        <span className="nav-mega-icon" style={{ backgroundColor: `${item.color}18`, color: item.color }}>
                          <Icon size={19} />
                        </span>
                        <div>
                          <small>{item.category}</small>
                          <h3>{item.name}</h3>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cpaas-copy-btn"
                        onClick={() => handleCopyText(item.name, item.snippet)}
                      >
                        {copiedId === item.name ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedId === item.name ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p>{item.desc}</p>
                    <pre className="cpaas-code-pre">
                      <code>{item.snippet}</code>
                    </pre>
                  </article>
                )
              })}
            </div>
          </section>
          <CpaasCodeExplorer />
        </>
      )}

      {page === 'email-templates' && (
        <>
          <section className="res-modules-section">
            <div className="section-heading">
              <div className="eyebrow">INTERACTIVE TEMPLATE STUDIO</div>
              <h2>
                Reusable HTML templates <span>with live variables.</span>
              </h2>
              <p>Select a template preset below or scroll to inspect how NanoMailer renders dynamic payloads.</p>
            </div>

            <div className="res-template-studio res-scroll-card">
              <div className="res-tpl-sidebar">
                {TEMPLATE_PRESETS.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`res-tpl-tab ${tpl.id === activeTemplate.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedTplId(tpl.id)}
                  >
                    <span className="method-badge method-post">{tpl.badge}</span>
                    <b>{tpl.name}</b>
                    <small>{tpl.endpoint}</small>
                  </button>
                ))}
              </div>
              <div className="res-tpl-preview">
                <div className="res-tpl-subject">
                  <span>Subject:</span>
                  <b>{activeTemplate.subject}</b>
                </div>
                <div className="res-tpl-vars">
                  {activeTemplate.variables.map((v) => (
                    <code key={v}>{v}</code>
                  ))}
                </div>
                <pre className="cpaas-code-pre">
                  <code>{activeTemplate.previewHtml}</code>
                </pre>
                <div className="res-tpl-foot">
                  <Link href="/app/templates" className="button button-primary button-sm">
                    Open Template Editor <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
          <CpaasWorkflowDocs />
        </>
      )}

      {page === 'faq' && (
        <>
          <section className="res-modules-section">
            <div className="section-heading">
              <div className="eyebrow">FREQUENTLY ASKED QUESTIONS</div>
              <h2>
                Clear answers about <span>NanoMailer.</span>
              </h2>
              <p>Filter by topic or scroll through each question one by one.</p>
            </div>

            <div className="res-faq-filters">
              {faqTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`lang-tab ${faqFilter === tag ? 'active' : ''}`}
                  onClick={() => setFaqFilter(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="res-faq-list">
              {RESOURCE_FAQS.filter((item) => faqFilter === 'All' || item.tag === faqFilter).map((item) => (
                <details key={item.q} className="res-scroll-card res-faq-item" open>
                  <summary>
                    <span className="res-faq-q">
                      <HelpCircle size={17} />
                      <b>{item.q}</b>
                    </span>
                    <span className="res-faq-tag">{item.tag}</span>
                    <ArrowDown size={15} />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
          <CpaasWorkflowDocs />
        </>
      )}

      <div className="secondary-cta" data-gsap="reveal">
        <div>
          <div className="eyebrow">READY TO BUILD</div>
          <h2>Start sending with NanoMailer in minutes.</h2>
        </div>
        <Link href="/signup" className="button button-primary">
          Create Free Workspace <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  )
}
