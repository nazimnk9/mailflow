'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight,
  BarChart3,
  Check,
  Code2,
  Copy,
  Globe2,
  Key,
  Layers3,
  Mail,
  Send,
  ShieldCheck,
  Terminal,
} from '@/components/solar-icons'
import { SectionAccent3DScene } from '@/components/marketing/three-scenes'

export type DocLang = 'Node.js' | 'Python' | 'cURL' | 'PHP'

interface EndpointDoc {
  id: string
  title: string
  method: 'POST' | 'GET' | 'SMTP'
  endpoint: string
  summary: string
  params: Array<{ name: string; type: string; desc: string }>
  responseJson: string
  code: Record<DocLang, string>
}

const ENDPOINT_DOCS: EndpointDoc[] = [
  {
    id: 'send-mail',
    title: 'Transactional Email',
    method: 'POST',
    endpoint: '/api/v1/mails/send-mail',
    summary: 'Send OTPs, receipts, password resets, or template-based transactional emails with sub-20ms dispatch.',
    params: [
      { name: 'from', type: 'string', desc: 'Verified sender address (e.g. auth@mail.yourdomain.com)' },
      { name: 'to', type: 'string | string[]', desc: 'Recipient email address or array of recipients' },
      { name: 'template_id', type: 'string (optional)', desc: 'Reusable NanoMailer template ID with {{variables}}' },
      { name: 'variables', type: 'object', desc: 'Dynamic key-value data injected into your template' },
    ],
    responseJson: `{
  "success": true,
  "status": 202,
  "data": {
    "mail_id": "mail_01JFK9X2Q7M",
    "state": "queued",
    "dkim": "signed",
    "latency_ms": 14
  }
}`,
    code: {
      'Node.js': `const res = await fetch("https://api.nanomailer.com/api/v1/mails/send-mail", {
  method: "POST",
  headers: {
    "Authorization": "Bearer nm_live_xxxxxxxxx",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    from: "auth@mail.yourdomain.com",
    to: "user@example.com",
    subject: "Your NanoMailer verification code",
    template_id: "tpl_otp_verify",
    variables: { name: "Alex", otp_code: "482910" }
  })
});
const data = await res.json();`,
      Python: `import requests

res = requests.post(
    "https://api.nanomailer.com/api/v1/mails/send-mail",
    headers={"Authorization": "Bearer nm_live_xxxxxxxxx"},
    json={
        "from": "auth@mail.yourdomain.com",
        "to": "user@example.com",
        "subject": "Your NanoMailer verification code",
        "template_id": "tpl_otp_verify",
        "variables": {"name": "Alex", "otp_code": "482910"}
    }
)
print(res.json())`,
      cURL: `curl -X POST https://api.nanomailer.com/api/v1/mails/send-mail \\
  -H "Authorization: Bearer nm_live_xxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "auth@mail.yourdomain.com",
    "to": "user@example.com",
    "subject": "Your NanoMailer verification code",
    "template_id": "tpl_otp_verify",
    "variables": { "name": "Alex", "otp_code": "482910" }
  }'`,
      PHP: `$ch = curl_init("https://api.nanomailer.com/api/v1/mails/send-mail");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
  "Authorization: Bearer nm_live_xxxxxxxxx",
  "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
  "from" => "auth@mail.yourdomain.com",
  "to" => "user@example.com",
  "subject" => "Your NanoMailer verification code",
  "template_id" => "tpl_otp_verify",
  "variables" => ["name" => "Alex", "otp_code" => "482910"]
]));
$response = curl_exec($ch);`,
    },
  },
  {
    id: 'domains',
    title: 'Domain & DNS Verify',
    method: 'POST',
    endpoint: '/api/v1/domains/{id}/verify',
    summary: 'Register sending domains and verify SPF, DKIM, and DMARC DNS records automatically for maximum inbox placement.',
    params: [
      { name: 'domain', type: 'string', desc: 'Your custom sending domain (e.g. mail.acme.io)' },
      { name: 'dkim_selector', type: 'string', desc: 'Auto-generated 2048-bit DKIM TXT key' },
      { name: 'spf_record', type: 'string', desc: 'v=spf1 include:spf.nanomailer.com ~all' },
      { name: 'dmarc_policy', type: 'string', desc: 'v=DMARC1; p=quarantine; rua=mailto:dmarc@...' },
    ],
    responseJson: `{
  "success": true,
  "data": {
    "domain": "mail.acme.io",
    "spf_verified": true,
    "dkim_verified": true,
    "dmarc_verified": true,
    "status": "verified"
  }
}`,
    code: {
      'Node.js': `// 1. Create domain & get DNS records
const created = await fetch("https://api.nanomailer.com/api/v1/domains/create", {
  method: "POST",
  headers: { "Authorization": "Bearer nm_live_xxxxxxxxx", "Content-Type": "application/json" },
  body: JSON.stringify({ domain: "mail.acme.io" })
}).then(r => r.json());

// 2. Verify SPF, DKIM & DMARC propagation
const verified = await fetch(\`https://api.nanomailer.com/api/v1/domains/\${created.data.id}/verify\`, {
  method: "POST",
  headers: { "Authorization": "Bearer nm_live_xxxxxxxxx" }
}).then(r => r.json());`,
      Python: `headers = {"Authorization": "Bearer nm_live_xxxxxxxxx"}
domain = requests.post(
    "https://api.nanomailer.com/api/v1/domains/create",
    headers=headers,
    json={"domain": "mail.acme.io"}
).json()

verified = requests.post(
    f"https://api.nanomailer.com/api/v1/domains/{domain['data']['id']}/verify",
    headers=headers
).json()`,
      cURL: `curl -X POST https://api.nanomailer.com/api/v1/domains/dom_8821/verify \\
  -H "Authorization: Bearer nm_live_xxxxxxxxx"`,
      PHP: `$ch = curl_init("https://api.nanomailer.com/api/v1/domains/dom_8821/verify");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer nm_live_xxxxxxxxx"]);
$verified = curl_exec($ch);`,
    },
  },
  {
    id: 'templates',
    title: 'Templates & Variables',
    method: 'POST',
    endpoint: '/api/v1/templates/create',
    summary: 'Design reusable HTML email templates once with Handlebars-style variables and trigger them across teams or APIs.',
    params: [
      { name: 'name', type: 'string', desc: 'Internal template name (e.g. Order Confirmation)' },
      { name: 'subject', type: 'string', desc: 'Dynamic subject line supporting {{order_id}}' },
      { name: 'html_content', type: 'string', desc: 'Responsive HTML body built in Visual or Code Editor' },
    ],
    responseJson: `{
  "success": true,
  "data": {
    "id": "tpl_order_receipt",
    "name": "Order Confirmation",
    "variables_detected": ["customer_name", "order_id", "total"]
  }
}`,
    code: {
      'Node.js': `await fetch("https://api.nanomailer.com/api/v1/templates/create", {
  method: "POST",
  headers: {
    "Authorization": "Bearer nm_live_xxxxxxxxx",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    name: "Order Confirmation",
    subject: "Order {{order_id}} confirmed",
    html_content: "<h1>Thanks {{customer_name}}!</h1><p>Total: {{total}}</p>"
  })
});`,
      Python: `requests.post(
    "https://api.nanomailer.com/api/v1/templates/create",
    headers={"Authorization": "Bearer nm_live_xxxxxxxxx"},
    json={
        "name": "Order Confirmation",
        "subject": "Order {{order_id}} confirmed",
        "html_content": "<h1>Thanks {{customer_name}}!</h1><p>Total: {{total}}</p>"
    }
)`,
      cURL: `curl -X POST https://api.nanomailer.com/api/v1/templates/create \\
  -H "Authorization: Bearer nm_live_xxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Order Confirmation","subject":"Order {{order_id}} confirmed","html_content":"<h1>Thanks {{customer_name}}!</h1>"}'`,
      PHP: `$ch = curl_init("https://api.nanomailer.com/api/v1/templates/create");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer nm_live_xxxxxxxxx", "Content-Type: application/json"]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
  "name" => "Order Confirmation",
  "subject" => "Order {{order_id}} confirmed",
  "html_content" => "<h1>Thanks {{customer_name}}!</h1>"
]));
curl_exec($ch);`,
    },
  },
  {
    id: 'campaigns',
    title: 'Campaigns & Contacts',
    method: 'POST',
    endpoint: '/api/v1/campaigns/create',
    summary: 'Target segmented contact lists, schedule marketing broadcasts, and monitor opens, clicks, and bounces.',
    params: [
      { name: 'title', type: 'string', desc: 'Campaign name for team analytics' },
      { name: 'list_ids', type: 'string[]', desc: 'Target contact lists or segments' },
      { name: 'template_id', type: 'string', desc: 'Verified campaign HTML template' },
      { name: 'scheduled_at', type: 'ISO8601 (optional)', desc: 'Send immediately or schedule for optimal timezone' },
    ],
    responseJson: `{
  "success": true,
  "data": {
    "campaign_id": "cmp_nov_launch",
    "recipients": 14820,
    "suppressed_skipped": 42,
    "status": "sending"
  }
}`,
    code: {
      'Node.js': `await fetch("https://api.nanomailer.com/api/v1/campaigns/create", {
  method: "POST",
  headers: {
    "Authorization": "Bearer nm_live_xxxxxxxxx",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    title: "Product Release v2.4",
    from_email: "news@mail.acme.io",
    list_ids: ["lst_active_users"],
    template_id: "tpl_release_notes"
  })
});`,
      Python: `requests.post(
    "https://api.nanomailer.com/api/v1/campaigns/create",
    headers={"Authorization": "Bearer nm_live_xxxxxxxxx"},
    json={
        "title": "Product Release v2.4",
        "from_email": "news@mail.acme.io",
        "list_ids": ["lst_active_users"],
        "template_id": "tpl_release_notes"
    }
)`,
      cURL: `curl -X POST https://api.nanomailer.com/api/v1/campaigns/create \\
  -H "Authorization: Bearer nm_live_xxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Product Release v2.4","from_email":"news@mail.acme.io","list_ids":["lst_active_users"],"template_id":"tpl_release_notes"}'`,
      PHP: `$ch = curl_init("https://api.nanomailer.com/api/v1/campaigns/create");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer nm_live_xxxxxxxxx", "Content-Type: application/json"]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
  "title" => "Product Release v2.4",
  "from_email" => "news@mail.acme.io",
  "list_ids" => ["lst_active_users"],
  "template_id" => "tpl_release_notes"
]));
curl_exec($ch);`,
    },
  },
  {
    id: 'logs-stats',
    title: 'Logs & Analytics',
    method: 'GET',
    endpoint: '/api/v1/mails/get-stats?days=30',
    summary: 'Inspect every delivered, opened, clicked, or bounced message with searchable logs and real-time analytics.',
    params: [
      { name: 'days', type: '7 | 30 | 90', desc: 'Aggregation window for delivery & engagement metrics' },
      { name: 'list-mails', type: 'GET /mails/list-mails', desc: 'Paginated logs filterable by state, domain, or recipient' },
      { name: 'suppressions', type: 'GET /suppressions', desc: 'Automatic bounce & unsubscribe protection list' },
    ],
    responseJson: `{
  "success": true,
  "data": {
    "total_sent": 248532,
    "delivered_rate": 99.4,
    "open_rate": 42.8,
    "click_rate": 11.6,
    "bounced": 142
  }
}`,
    code: {
      'Node.js': `const stats = await fetch(
  "https://api.nanomailer.com/api/v1/mails/get-stats?days=30",
  { headers: { "Authorization": "Bearer nm_live_xxxxxxxxx" } }
).then(r => r.json());

const logs = await fetch(
  "https://api.nanomailer.com/api/v1/mails/list-mails?limit=25",
  { headers: { "Authorization": "Bearer nm_live_xxxxxxxxx" } }
).then(r => r.json());`,
      Python: `headers = {"Authorization": "Bearer nm_live_xxxxxxxxx"}
stats = requests.get(
    "https://api.nanomailer.com/api/v1/mails/get-stats?days=30",
    headers=headers
).json()
logs = requests.get(
    "https://api.nanomailer.com/api/v1/mails/list-mails?limit=25",
    headers=headers
).json()`,
      cURL: `curl "https://api.nanomailer.com/api/v1/mails/get-stats?days=30" \\
  -H "Authorization: Bearer nm_live_xxxxxxxxx"`,
      PHP: `$ch = curl_init("https://api.nanomailer.com/api/v1/mails/get-stats?days=30");
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer nm_live_xxxxxxxxx"]);
$stats = curl_exec($ch);`,
    },
  },
  {
    id: 'smtp',
    title: 'SMTP Relay',
    method: 'SMTP',
    endpoint: 'smtp.nanomailer.com:587',
    summary: 'Drop-in TLS/STARTTLS SMTP relay powered by your scoped NanoMailer API key — works with Nodemailer, Laravel, Django & Rails.',
    params: [
      { name: 'host', type: 'smtp.nanomailer.com', desc: 'Global edge-routed SMTP endpoint' },
      { name: 'port', type: '587 (STARTTLS) / 465 (SSL)', desc: 'Encrypted submission ports' },
      { name: 'username', type: 'nanomailer', desc: 'Static SMTP username for all workspaces' },
      { name: 'password', type: 'nm_live_xxxxxxxxx', desc: 'Any scoped NanoMailer API Key' },
    ],
    responseJson: `250 2.0.0 OK: queued as nm_smtp_99381a2
TLS: TLSv1.3 cipher TLS_AES_256_GCM_SHA384
DKIM-Signature: v=1; a=rsa-sha256; d=mail.acme.io`,
    code: {
      'Node.js': `import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.nanomailer.com",
  port: 587,
  secure: false,
  auth: { user: "nanomailer", pass: process.env.NANOMAILER_API_KEY }
});

await transporter.sendMail({
  from: "notifications@mail.acme.io",
  to: "customer@example.com",
  subject: "Welcome aboard!",
  html: "<b>Your account is ready.</b>"
});`,
      Python: `import smtplib
from email.message import EmailMessage

msg = EmailMessage()
msg["From"] = "notifications@mail.acme.io"
msg["To"] = "customer@example.com"
msg["Subject"] = "Welcome aboard!"
msg.set_content("Your account is ready.")

with smtplib.SMTP("smtp.nanomailer.com", 587) as server:
    server.starttls()
    server.login("nanomailer", "nm_live_xxxxxxxxx")
    server.send_message(msg)`,
      cURL: `curl --url "smtp://smtp.nanomailer.com:587" --ssl-reqd \\
  --mail-from "notifications@mail.acme.io" \\
  --mail-rcpt "customer@example.com" \\
  --user "nanomailer:nm_live_xxxxxxxxx" \\
  -T email.eml`,
      PHP: `$mailer->isSMTP();
$mailer->Host = "smtp.nanomailer.com";
$mailer->SMTPAuth = true;
$mailer->Username = "nanomailer";
$mailer->Password = getenv("NANOMAILER_API_KEY");
$mailer->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
$mailer->Port = 587;`,
    },
  },
]

gsap.registerPlugin(ScrollTrigger)

export function CpaasCodeExplorer() {
  const [activeDocId, setActiveDocId] = useState<string>('send-mail')
  const [lang, setLang] = useState<DocLang>('Node.js')
  const [copied, setCopied] = useState(false)
  const [simState, setSimState] = useState<'idle' | 'running' | 'done'>('idle')
  const sectionRef = useRef<HTMLElement | null>(null)
  const didMountRef = useRef(false)
  const lastScrollIdxRef = useRef(0)

  const activeIndex = Math.max(
    0,
    ENDPOINT_DOCS.findIndex((d) => d.id === activeDocId)
  )
  const activeDoc = ENDPOINT_DOCS[activeIndex] ?? ENDPOINT_DOCS[0]
  const codeText = activeDoc.code[lang]

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // "Animate Anything" style scroll-scrubbed converging heading
      const headingLeft = root.querySelector<HTMLElement>('.cpaas-title-left')
      const headingRight = root.querySelector<HTMLElement>('.cpaas-title-right')
      if (headingLeft && headingRight) {
        gsap.fromTo(
          headingLeft,
          { x: -130, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 95%',
              end: 'top 65%',
              scrub: 0.75,
            },
          }
        )
        gsap.fromTo(
          headingRight,
          { x: 130, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 95%',
              end: 'top 65%',
              scrub: 0.75,
            },
          }
        )
      }

      // Entrance of the Top Timeline + Split IDE Stage
      gsap.fromTo(
        '.cpaas-timeline-bar',
        { y: -28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cpaas-stage-wrap',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      )

      gsap.fromTo(
        '.cpaas-story-card',
        { x: -80, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cpaas-stage-wrap',
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      )

      gsap.fromTo(
        '.cpaas-ide-card',
        { x: 80, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cpaas-stage-wrap',
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      )

      // Jitter-free scroll-stepped progression using native CSS sticky track
      const isDesktop = window.innerWidth > 960
      if (isDesktop) {
        ScrollTrigger.create({
          trigger: '.cpaas-scroll-track',
          start: 'top 92px',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const nextIdx = Math.min(
              ENDPOINT_DOCS.length - 1,
              Math.floor(self.progress * ENDPOINT_DOCS.length)
            )
            if (nextIdx !== lastScrollIdxRef.current) {
              lastScrollIdxRef.current = nextIdx
              setActiveDocId(ENDPOINT_DOCS[nextIdx].id)
              setSimState('idle')
            }
          },
        })
      }
    }, root)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const root = sectionRef.current
    if (!root) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cpaas-story-animate',
        { x: -28, opacity: 0.15 },
        {
          x: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      )
      gsap.fromTo(
        '.cpaas-code-pre',
        { x: 32, opacity: 0.15 },
        { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity' }
      )
      gsap.fromTo(
        '.cpaas-floating-response',
        { y: 24, x: 24, opacity: 0.15, scale: 0.96 },
        {
          y: 0,
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.46,
          ease: 'back.out(1.2)',
          clearProps: 'transform,opacity',
        }
      )
    }, root)

    return () => ctx.revert()
  }, [activeDocId, lang])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard fallback
    }
  }

  const handleSimulate = () => {
    setSimState('running')
    setTimeout(() => {
      setSimState('done')
    }, 360)
  }

  const progressPct = ((activeIndex + 1) / ENDPOINT_DOCS.length) * 100

  return (
    <section ref={sectionRef} className="cpaas-docs-section">
      <div className="section-heading">
        <div className="eyebrow">DEVELOPER-FIRST CODE &amp; API DOCS</div>
        <h2>
          <span className="cpaas-title-left" style={{ display: 'inline-block' }}>Integrate in minutes.</span>{' '}
          <span className="cpaas-title-right" style={{ display: 'inline-block' }}>Understand every endpoint.</span>
        </h2>
        <p>
          Scroll or click through NanoMailer&apos;s real REST API, DNS verification, templates, campaigns, analytics, and
          SMTP relay step by step.
        </p>
      </div>

      <div className="cpaas-scroll-track">
        <div className="cpaas-stage-wrap">
        {/* Top Glowing Horizontal Step Timeline */}
        <div className="cpaas-timeline-bar" role="tablist" aria-label="NanoMailer API Endpoints">
          <div className="cpaas-timeline-track" aria-hidden="true">
            <div className="cpaas-timeline-fill" style={{ width: `${progressPct}%` }} />
          </div>
          {ENDPOINT_DOCS.map((doc, idx) => {
            const isActive = idx === activeIndex
            const isReached = idx <= activeIndex
            return (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`cpaas-timeline-node ${isActive ? 'is-active' : ''} ${isReached ? 'is-reached' : ''}`}
                onClick={() => {
                  lastScrollIdxRef.current = idx
                  setActiveDocId(doc.id)
                  setSimState('idle')
                }}
              >
                <span className="timeline-step-dot">0{idx + 1}</span>
                <span className="timeline-node-label">{doc.title}</span>
              </button>
            )
          })}
        </div>

        {/* Split Interactive Story + IDE Stage */}
        <div className="cpaas-split-stage">
          {/* Left Narrative + Parameters Card */}
          <div className="cpaas-story-card">
            <div className="cpaas-story-top cpaas-story-animate">
              <span className="cpaas-big-step">0{activeIndex + 1}</span>
              <div className="cpaas-endpoint-pill">
                <span className={`method-badge method-${activeDoc.method.toLowerCase()}`}>
                  {activeDoc.method}
                </span>
                <code>{activeDoc.endpoint}</code>
              </div>
            </div>

            <h3 className="cpaas-story-title cpaas-story-animate">{activeDoc.title}</h3>
            <p className="cpaas-doc-summary cpaas-story-animate">{activeDoc.summary}</p>

            <div className="cpaas-params-grid cpaas-story-animate">
              {activeDoc.params.map((p) => (
                <div key={p.name} className="cpaas-param-card">
                  <div className="cpaas-param-top">
                    <code>{p.name}</code>
                    <span>{p.type}</span>
                  </div>
                  <p>{p.desc}</p>
                </div>
              ))}
            </div>

            <div className="cpaas-story-footer cpaas-story-animate">
              <Link href="/documentation" className="text-link">
                Read full API reference <ArrowRight size={14} />
              </Link>
              <span className="cpaas-scroll-hint">Scroll to step through endpoints ↓</span>
            </div>
          </div>

          {/* Right Glowing IDE Terminal + Floating Response */}
          <div className="cpaas-ide-card">
            <div className="cpaas-ide-header">
              <div className="cpaas-ide-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="code-lang-tabs" role="group" aria-label="Language selector">
                {(['Node.js', 'Python', 'cURL', 'PHP'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`lang-tab ${lang === item ? 'active' : ''}`}
                    onClick={() => setLang(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="cpaas-ide-actions">
                <button type="button" className="cpaas-copy-btn" onClick={handleCopy} title="Copy code snippet">
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  className="button button-primary button-sm"
                  onClick={handleSimulate}
                  disabled={simState === 'running'}
                >
                  {simState === 'running' ? 'Running…' : simState === 'done' ? '✓ 200 OK' : 'Test Run'}
                </button>
              </div>
            </div>

            <pre className="cpaas-code-pre">
              <code>{codeText}</code>
            </pre>

            <div className="cpaas-floating-response">
              <div className="cpaas-response-head">
                <span>Response · {activeDoc.endpoint}</span>
                <em className={simState === 'done' ? 'is-live' : ''}>
                  {simState === 'done' ? '● Live 200 OK' : 'Sample Payload'}
                </em>
              </div>
              <pre className="cpaas-response-pre">
                <code>{activeDoc.responseJson}</code>
              </pre>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}

const ARCHITECTURE_STEPS = [
  {
    step: '01',
    icon: Key,
    title: 'Create Workspace & Scoped API Keys',
    endpoint: 'POST /api/v1/api-keys',
    desc: 'Organize teams into isolated workspaces, invite members with role permissions, and issue scoped REST/SMTP API keys.',
  },
  {
    step: '02',
    icon: Globe2,
    title: 'Authenticate Sending Domains (DNS)',
    endpoint: 'POST /api/v1/domains/verify',
    desc: 'Add your custom domain and verify SPF, 2048-bit DKIM, and DMARC records in real time for strong inbox reputation.',
  },
  {
    step: '03',
    icon: Layers3,
    title: 'Manage Contacts, Lists & Templates',
    endpoint: 'POST /api/v1/templates/create',
    desc: 'Import subscribers into segmented lists and build reusable dynamic HTML templates with {{variable}} placeholders.',
  },
  {
    step: '04',
    icon: Send,
    title: 'Send via REST API, SMTP or Campaigns',
    endpoint: 'POST /api/v1/mails/send-mail',
    desc: 'Trigger instant OTPs and product alerts via API/SMTP, or launch scheduled marketing campaigns from the dashboard.',
  },
  {
    step: '05',
    icon: BarChart3,
    title: 'Monitor Logs, Stats & Suppressions',
    endpoint: 'GET /api/v1/mails/get-stats',
    desc: 'Track every queued, delivered, opened, clicked, and bounced event while auto-protecting lists via suppression rules.',
  },
]

export function CpaasWorkflowDocs() {
  const archRef = useRef<HTMLElement | null>(null)
  const [activeArchIdx, setActiveArchIdx] = useState(0)

  useEffect(() => {
    const root = archRef.current
    if (!root) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cpaas-arch-copy',
        { x: -80, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 92%',
            end: 'top 58%',
            scrub: 0.75,
          },
        }
      )

      const stepCards = gsap.utils.toArray<HTMLElement>('.cpaas-arch-step-card', root)
      stepCards.forEach((card, idx) => {
        const fromRight = idx % 2 === 0
        gsap.fromTo(
          card,
          {
            x: fromRight ? 130 : -110,
            y: 30,
            scale: 0.92,
            rotateY: fromRight ? -10 : 10,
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
              end: 'top 54%',
              scrub: 0.8,
            },
          }
        )

        ScrollTrigger.create({
          trigger: card,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveArchIdx(idx),
          onEnterBack: () => setActiveArchIdx(idx),
        })
      })
    }, root)

    return () => ctx.revert()
  }, [])

  const activeStep = ARCHITECTURE_STEPS[activeArchIdx] ?? ARCHITECTURE_STEPS[0]

  return (
    <section ref={archRef} className="cpaas-architecture-section" data-gsap="reveal">
      <div className="cpaas-arch-grid">
        <div className="cpaas-arch-copy">
          <div className="eyebrow">HOW NANOMAILER WORKS</div>
          <h2>
            Documented from <span>first DNS record</span> to final delivery event.
          </h2>
          <p>
            Every module inside NanoMailer maps cleanly between our visual dashboard and developer REST/SMTP APIs—so
            engineering and growth teams ship without friction.
          </p>

          <div className="cpaas-arch-3d-card">
            <SectionAccent3DScene variant="shield" />
            <div className="cpaas-arch-3d-caption">
              <ShieldCheck size={16} />
              <div>
                <b>
                  Step {activeStep.step} · {activeStep.title}
                </b>
                <small>{activeStep.endpoint}</small>
              </div>
            </div>
          </div>
        </div>

        <div className="cpaas-arch-steps">
          {ARCHITECTURE_STEPS.map(({ step, icon: Icon, title, endpoint, desc }, idx) => (
            <article
              key={step}
              className={`cpaas-arch-step-card ${idx === activeArchIdx ? 'is-active' : ''}`}
            >
              <div className="cpaas-step-badge">{step}</div>
              <div className="cpaas-step-body">
                <div className="cpaas-step-head">
                  <span className="cpaas-step-icon">
                    <Icon size={16} />
                  </span>
                  <h3>{title}</h3>
                </div>
                <p>{desc}</p>
                <code className="cpaas-step-endpoint">{endpoint}</code>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const PAGE_SNIPPETS: Record<string, { title: string; endpoint: string; code: string }> = {
  'email-api': {
    title: 'Send Transactional Mail via REST API',
    endpoint: 'POST /api/v1/mails/send-mail',
    code: `await fetch("https://api.nanomailer.com/api/v1/mails/send-mail", {
  method: "POST",
  headers: { "Authorization": "Bearer nm_live_xxx", "Content-Type": "application/json" },
  body: JSON.stringify({ from: "hi@mail.acme.io", to: "user@example.com", subject: "Welcome!", html: "<p>Hello!</p>" })
});`,
  },
  'smtp-service': {
    title: 'Connect via Encrypted SMTP Relay',
    endpoint: 'smtp.nanomailer.com:587',
    code: `const transporter = nodemailer.createTransport({
  host: "smtp.nanomailer.com",
  port: 587,
  auth: { user: "nanomailer", pass: process.env.NANOMAILER_API_KEY }
});`,
  },
  'email-deliverability': {
    title: 'Verify SPF, DKIM & DMARC Records',
    endpoint: 'POST /api/v1/domains/{id}/verify',
    code: `const status = await fetch("https://api.nanomailer.com/api/v1/domains/dom_01/verify", {
  method: "POST",
  headers: { "Authorization": "Bearer nm_live_xxx" }
}).then(r => r.json());`,
  },
  'email-templates': {
    title: 'Create Dynamic Variable Templates',
    endpoint: 'POST /api/v1/templates/create',
    code: `await fetch("https://api.nanomailer.com/api/v1/templates/create", {
  method: "POST",
  headers: { "Authorization": "Bearer nm_live_xxx", "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Reset Password", subject: "Reset code: {{code}}", html_content: "<p>Code: {{code}}</p>" })
});`,
  },
}

export function SecondaryCodeSpotlight({ page }: { page: string }) {
  const snippet = PAGE_SNIPPETS[page] ?? {
    title: 'Quickstart with NanoMailer API',
    endpoint: 'GET /api/v1/mails/get-stats?days=30',
    code: `const stats = await fetch("https://api.nanomailer.com/api/v1/mails/get-stats?days=30", {
  headers: { "Authorization": "Bearer nm_live_xxx" }
}).then(r => r.json());`,
  }

  return (
    <section className="secondary-code-spotlight" data-gsap="reveal">
      <div className="secondary-code-head">
        <div className="secondary-code-title">
          <Code2 size={16} />
          <b>{snippet.title}</b>
        </div>
        <code>{snippet.endpoint}</code>
      </div>
      <pre className="cpaas-code-pre">
        <code>{snippet.code}</code>
      </pre>
      <div className="secondary-code-foot">
        <span>Works with Node.js, Python, PHP, Go, and standard SMTP clients.</span>
        <Link href="/documentation" className="text-link">
          Read full docs <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  )
}
