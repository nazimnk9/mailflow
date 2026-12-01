'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Filter,
  Globe2,
  Inbox,
  Layers3,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Pause,
  Play,
  Quote,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  ThumbsUp,
  TrendingUp,
  Workflow,
  X,
  Zap,
} from '@/components/solar-icons'
import { BrandMark } from '@/components/brand-mark'
import { ThemeToggle } from '@/components/theme-toggle'
import { authToken } from '@/lib/auth-token'
import type { UserProfile } from '@/lib/api/auth'
import { useLogoutMutation } from '@/lib/hooks/use-auth-mutations'

const products = [
  ['Email marketing', '/email-marketing', 'Campaigns, audiences, and automation'],
  ['Transactional email', '/transactional-email', 'Reliable messages for every moment'],
  ['Email API', '/email-api', 'A developer-first sending API'],
  ['SMTP service', '/smtp-service', 'Simple, powerful SMTP relay'],
  ['Deliverability', '/email-deliverability', 'Build trust with every send'],
]
const resources = [['Documentation', '/documentation'], ['Integrations', '/integrations'], ['Email templates', '/email-templates'], ['Help center', '/faq']]
const featureCards = [
  { icon: Send, title: 'Campaigns that connect', text: 'Create thoughtful emails, reach the right people, and learn what resonates.' },
  { icon: Workflow, title: 'Journeys that feel personal', text: 'Automate the moments that matter with clear, flexible customer journeys.' },
  { icon: Code2, title: 'Infrastructure built for developers', text: 'Send transactional email with a clean API, flexible SMTP, and useful logs.' },
  { icon: BarChart3, title: 'Insights you can act on', text: 'See delivery, opens, clicks, and performance in one calm, clear workspace.' },
]
const steps = [
  ['01', 'Create your account', 'Set up a workspace for your team and choose the way you want to send.'],
  ['02', 'Add your sending domain', 'Connect a domain you own and keep marketing and transactional streams organized.'],
  ['03', 'Authenticate your email', 'Publish SPF, DKIM, and DMARC records to help mailbox providers trust your mail.'],
  ['04', 'Bring in your audience', 'Import contacts, create a segment, or connect your product through the API.'],
  ['05', 'Build a campaign or template', 'Start with a reusable template or create a transactional message for your app.'],
  ['06', 'Send with SMTP or REST', 'Use the campaign workspace, SMTP relay, or a simple API request.'],
  ['07', 'Learn and improve', 'Monitor delivery, opens, clicks, bounces, and engagement as it happens.'],
]
const faqs = [
  ['Can I use NanoMailer for both marketing and transactional email?', 'Yes. Keep campaigns, customer journeys, and product-triggered email together, with separate sending domains and clear reporting.'],
  ['Do I need to be a developer to create campaigns?', 'No. The campaign workspace is designed for marketers, while the REST API and SMTP relay are ready when your team needs them.'],
  ['How does domain authentication work?', 'NanoMailer provides the SPF, DKIM, and DMARC records for your sending domain and guides you through verifying them with your DNS provider.'],
  ['Can I connect the platform to my existing tools?', 'The integrations area is designed for CRM, commerce, automation, and developer tools. The initial catalog is sample data until backend connections are added.'],
]

export type TestimonialItem = {
  id: string
  quote: string
  name: string
  role: string
  company: string
  category: string
  initials: string
  avatarGradient: string
  metric: string
  metricLabel: string
  highlightTag: string
  tags: string[]
  verified: boolean
}

const testimonials: TestimonialItem[] = [
  {
    id: 'jordan',
    quote: 'Campaigns feel simple for our team and flexible enough to grow with every customer journey.',
    name: 'Jordan Ellis',
    role: 'Head of Lifecycle Marketing',
    company: 'CraftSphere Commerce',
    category: 'Lifecycle Marketing',
    initials: 'JE',
    avatarGradient: 'linear-gradient(135deg, #1374f8, #0ea5e9)',
    metric: '+142%',
    metricLabel: 'CTR & Open Lift',
    highlightTag: 'Marketing Favorite',
    tags: ['Visual Drag-and-Drop', 'Dynamic Segments', 'A/B Testing'],
    verified: true,
  },
  {
    id: 'alex',
    quote: 'Finally, a platform that lets our marketing and engineering teams work from the same source of truth.',
    name: 'Alex Morgan',
    role: 'VP of Product Experience',
    company: 'NorthStar Cloud',
    category: 'Product Leadership',
    initials: 'AM',
    avatarGradient: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    metric: '3.8x',
    metricLabel: 'Faster Campaign Launch',
    highlightTag: 'Cross-functional',
    tags: ['Collaborative Workflows', 'Unified Analytics', 'Shared Templates'],
    verified: true,
  },
  {
    id: 'priya',
    quote: 'We can see what happens after every API send without asking our engineers to build another dashboard.',
    name: 'Priya Shah',
    role: 'Staff Infrastructure Architect',
    company: 'FinPulse Systems',
    category: 'Engineering & API',
    initials: 'PS',
    avatarGradient: 'linear-gradient(135deg, #059669, #10b981)',
    metric: '< 18ms',
    metricLabel: 'Global Delivery Latency',
    highlightTag: 'Developer Loved',
    tags: ['REST API v1', 'Real-time Webhooks', 'Flexible SMTP Relay'],
    verified: true,
  },
  {
    id: 'marcus',
    quote: 'Our inbox placement shot up to 99.8% within two weeks of authenticating our domains with NanoMailer.',
    name: 'Marcus Vance',
    role: 'Deliverability & Growth Lead',
    company: 'Beacon Media Labs',
    category: 'Deliverability & Growth',
    initials: 'MV',
    avatarGradient: 'linear-gradient(135deg, #ea580c, #f59e0b)',
    metric: '99.8%',
    metricLabel: 'Inbox Placement Rate',
    highlightTag: 'High Reputation',
    tags: ['DKIM & SPF Authentication', 'Reputation Shield', 'Suppression Guard'],
    verified: true,
  },
]

const testimonialCategories = [
  'All Stories',
  'Lifecycle Marketing',
  'Product Leadership',
  'Engineering & API',
  'Deliverability & Growth',
]

const pageInfo: Record<string, { eyebrow: string; title: string; description: string; bullets: string[] }> = {
  features: { eyebrow: 'One platform, two ways to send', title: 'Email that works across your whole business.', description: 'Move from campaign idea to reliable delivery in one calm, connected workspace.', bullets: ['Campaigns and audience management', 'Transactional email and SMTP', 'Automation and useful analytics'] },
  'email-marketing': { eyebrow: 'Email marketing', title: 'Make every campaign feel more personal.', description: 'Bring your audience, content, and performance data together so great messages are easier to send.', bullets: ['Segment contacts with flexible attributes', 'Build campaigns from reusable templates', 'Track the metrics that matter'] },
  'transactional-email': { eyebrow: 'Transactional email', title: 'The messages your product depends on.', description: 'Send receipts, sign-in links, and product notifications through infrastructure designed for dependable delivery.', bullets: ['Fast REST API and SMTP relay', 'Message events and searchable logs', 'Separate domains and streams'] },
  'email-api': { eyebrow: 'Developer tools', title: 'A clean API for the emails that matter.', description: 'Integrate email sending into your product with straightforward requests and useful delivery events.', bullets: ['REST API with practical examples', 'Events and webhooks for observability', 'Keys scoped to your workspace'] },
  'smtp-service': { eyebrow: 'SMTP service', title: 'Reliable sending, without the busywork.', description: 'Connect your application to a flexible SMTP relay and understand every message as it moves.', bullets: ['Simple host and port configuration', 'Dedicated credentials for environments', 'Delivery logs built for debugging'] },
  automation: { eyebrow: 'Email automation', title: 'Build customer journeys that keep moving.', description: 'Create useful welcome, onboarding, and lifecycle journeys with simple visual workflows.', bullets: ['Behavior-based triggers', 'Branches, delays, and email steps', 'Performance at every step'] },
  campaigns: { eyebrow: 'Campaigns', title: 'Create campaigns with a clear point of view.', description: 'Bring your content, audience, and schedule into a single workflow from draft to report.', bullets: ['Reusable campaign templates', 'A/B test and schedule controls', 'Campaign reporting'] },
  analytics: { eyebrow: 'Email analytics', title: 'See what happened after send.', description: 'Get a readable view of engagement, delivery health, and the next best action.', bullets: ['Delivery, open, and click trends', 'Campaign and domain comparisons', 'Exportable reporting'] },
  'email-deliverability': { eyebrow: 'Deliverability', title: 'Build a healthier path to the inbox.', description: 'Authenticate your domains, monitor sending reputation, and understand delivery events.', bullets: ['SPF, DKIM, and DMARC guidance', 'Bounce and complaint monitoring', 'Domain health reporting'] },
  'email-templates': { eyebrow: 'Email templates', title: 'Start with a strong foundation.', description: 'Give your team a library of flexible, on-brand building blocks for every kind of message.', bullets: ['Reusable campaign layouts', 'Transactional message patterns', 'Preview on desktop and mobile'] },
  integrations: { eyebrow: 'Integrations', title: 'Make email part of your stack.', description: 'Connect customer data, commerce, and automation tools to the messages you send.', bullets: ['CRM and commerce categories', 'Automation and developer tools', 'API-first connection patterns'] },
  pricing: { eyebrow: 'Pricing', title: 'A plan that grows with your sending.', description: 'Start with the essentials and find a plan that fits your audience and product.', bullets: ['Free tier for getting started', 'Predictable volume-based plans', 'Upgrade as your sending grows'] },
  documentation: { eyebrow: 'Documentation', title: 'Everything you need to get started.', description: 'Find quickstarts, sending guides, and API references for your team.', bullets: ['Account and domain setup', 'First campaign walkthrough', 'API and SMTP quickstarts'] },
  'about-us': { eyebrow: 'About NanoMailer', title: 'Thoughtful infrastructure for better communication.', description: 'NanoMailer brings the human side of marketing and the reliability of developer email into one product.', bullets: ['Designed for modern teams', 'A focus on transparency and control', 'Built to grow with your business'] },
  'contact-us': { eyebrow: 'Contact', title: 'Let’s talk about what you’re building.', description: 'Tell us about your email program and we’ll help you find a good place to start.', bullets: ['Product and plan questions', 'Migration and deliverability guidance', 'Technical conversations'] },
  faq: { eyebrow: 'Frequently asked questions', title: 'A few helpful answers to start.', description: 'Learn how campaigns, sending domains, and developer tools fit together.', bullets: ['Marketing and transactional email', 'Domain verification', 'Integration options'] },
  'privacy-policy': { eyebrow: 'Privacy', title: 'Privacy is part of the product.', description: 'This sample privacy page is a frontend scaffold. Add your company’s reviewed policy before launch.', bullets: ['Data handling overview', 'Customer controls', 'Contact information'] },
  'terms-conditions': { eyebrow: 'Terms', title: 'Clear expectations for every workspace.', description: 'This sample terms page is a frontend scaffold. Replace it with your company’s reviewed terms before launch.', bullets: ['Account responsibilities', 'Acceptable use', 'Service availability'] },
}

const platformServices = [
  {
    id: 'campaigns',
    category: 'marketing',
    categoryLabel: 'Campaigns & Marketing',
    badge: 'Visual & HTML Editor',
    icon: Mail,
    color: '#2563eb',
    title: 'Email Marketing & Campaign Studio',
    description: 'Craft high-converting newsletters and promotional campaigns with our drag-and-drop visual builder, rich HTML code editor, and pre-built responsive templates.',
    features: [
      'Visual drag-and-drop & plain-text composer',
      'Live split-screen HTML & CSS code editor',
      'Fullscreen workspace with responsive mobile views',
      'Tested reusable marketing & transactional templates',
    ],
    metric: '✨ Visual + HTML + Plain-Text Suite',
    link: '/email-templates',
    ctaText: 'Explore Campaign Studio',
  },
  {
    id: 'api-smtp',
    category: 'developer',
    categoryLabel: 'Developer Infrastructure',
    badge: 'Transactional Engine',
    icon: Code2,
    color: '#0284c7',
    title: 'Developer REST API & High-Speed SMTP',
    description: 'Deliver transactional alerts, verification codes, and order notifications with sub-250ms latency using our global REST API or enterprise SMTP relay.',
    features: [
      'Developer REST API with POST /v1/messages',
      'Global distributed SMTP relay with TLS 1.3 encryption',
      'Real-time webhook events with HMAC-SHA256 signatures',
      'Official SDKs for Node.js, Python, PHP, and cURL',
    ],
    metric: '🚀 <250ms API Latency & 99.99% Uptime',
    link: '/email-api',
    ctaText: 'View API & SMTP Docs',
  },
  {
    id: 'automation',
    category: 'marketing',
    categoryLabel: 'Automation Engine',
    badge: 'Customer Journeys',
    icon: Workflow,
    color: '#8b5cf6',
    title: 'Visual Marketing Automation Journeys',
    description: 'Build intelligent multi-step customer journeys on a visual flowchart canvas with event-driven triggers, conditional branches, and automated audience tagging.',
    features: [
      'Visual flowchart canvas with drag-and-drop steps',
      'Behavioral triggers (Sign-up, Cart abandon, Link clicked)',
      'Multi-branch If/Else condition logic (Yes/No pathways)',
      'Dynamic audience segmentation and lifecycle tags',
    ],
    metric: '🤖 Multi-Branch Decision Flowcharts',
    link: '/app/automations/create',
    ctaText: 'Open Visual Canvas',
  },
  {
    id: 'hygiene',
    category: 'deliverability',
    categoryLabel: 'Deliverability & Hygiene',
    badge: 'List Hygiene',
    icon: ShieldCheck,
    color: '#059669',
    title: 'Real-Time Email Verification & Hygiene',
    description: 'Protect sender reputation by filtering out invalid emails, disposable addresses, syntax errors, and spam traps with real-time API checks and bulk CSV scrubbing.',
    features: [
      'Real-time single address verification with syntax & MX checks',
      'Bulk CSV scrubber processing 10,000+ contacts/minute',
      'Disposable temporary inbox & role account detection',
      'Honeypot and spam trap elimination algorithms',
    ],
    metric: '🛡️ 99.8% Hygiene Accuracy Shield',
    link: '/app/verify',
    ctaText: 'Launch Verifier Tool',
  },
  {
    id: 'placement',
    category: 'deliverability',
    categoryLabel: 'Deliverability & Hygiene',
    badge: 'Inbox Placement',
    icon: TrendingUp,
    color: '#d97706',
    title: 'InboxReady Placement Suite & DNSBL Monitor',
    description: 'Ensure your emails land in the primary inbox instead of the spam folder with pre-send seed list testing, automated IP warmup, and 24/7 DNSBL blacklist monitoring.',
    features: [
      'Seed list testing across Gmail, Outlook, Yahoo, and iCloud',
      'Continuous 50+ DNSBL blocklist monitor with auto-alerts',
      'Automated dedicated IP warmup schedules',
      'SPF, DKIM, DMARC, and BIMI authentication health check',
    ],
    metric: '📈 99.98% Primary Inbox Placement Target',
    link: '/app/inbox-placement',
    ctaText: 'Inspect Placement Suite',
  },
  /*
  {
    id: 'sms-whatsapp',
    category: 'omnichannel',
    categoryLabel: 'Omnichannel & Mobile',
    badge: 'Mobile Broadcast',
    icon: Smartphone,
    color: '#0891b2',
    title: 'Multi-Channel SMS & WhatsApp Messaging',
    description: 'Expand customer touchpoints beyond the inbox with high-open SMS broadcasts and verified WhatsApp Business messages directly from your campaign studio.',
    features: [
      'Unified SMS broadcast builder with live GSM character counter',
      'Meta-approved WhatsApp Business template integration',
      'Interactive smartphone frame for realistic mobile previews',
      'Global carrier delivery network covering 190+ countries',
    ],
    metric: '📱 98% Open Rates within 3 Minutes',
    link: '/app/campaigns/sms',
    ctaText: 'Design Mobile Campaign',
  },
  {
    id: 'crm',
    category: 'omnichannel',
    categoryLabel: 'Sales CRM & Deals',
    badge: 'Sales Pipeline',
    icon: Layers3,
    color: '#db2777',
    title: 'Sales CRM & Deals Pipeline (Kanban)',
    description: 'Turn email engagement into closed revenue with our Kanban deals board. Track deal stages, forecast pipeline value, manage sales tasks, and review contact histories.',
    features: [
      '5-stage visual Kanban pipeline with total deal valuation',
      'Drag-and-drop deal progression and stage win probability',
      'Unified contact history showing every email, SMS, and form submit',
      'Sales task assignment with due dates and priority flags',
    ],
    metric: '💼 Full Customer Lifecycle & Deal Tracking',
    link: '/app/deals',
    ctaText: 'View Deals Pipeline',
  },
  {
    id: 'inbound',
    category: 'developer',
    categoryLabel: 'Developer Infrastructure',
    badge: 'Inbound Routing',
    icon: Inbox,
    color: '#4f46e5',
    title: 'Inbound Mail Routing & Webhook Parser',
    description: 'Transform inbound emails into structured JSON payloads. Parse MIME structures, strip quoted signatures, extract attachments, and forward directly to your webhook endpoints.',
    features: [
      'Pattern matching rules (match_recipient, match_header, catch-all)',
      'Clean signature stripping and structured JSON normalization',
      'Attachment decoding and secure webhook delivery',
      'Live interactive route sandbox with instant test dispatch',
    ],
    metric: '⚡ Automated MIME Parsing & Webhooks',
    link: '/app/inbound-routes',
    ctaText: 'Configure Inbound Routes',
  },
  */
]

export function MarketingSite({ page = 'home' }: { page?: string }) {
  const [menu, setMenu] = useState<'products' | 'resources' | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [serviceCategory, setServiceCategory] = useState<'all' | 'marketing' | 'developer' | 'deliverability' | 'omnichannel'>('all')
  const [testimonialIndex, setTestimonialIndex] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState<string>('All Stories')
  const [storyLikes, setStoryLikes] = useState<Record<string, { count: number; liked: boolean }>>({
    jordan: { count: 64, liked: false },
    alex: { count: 52, liked: false },
    priya: { count: 79, liked: false },
    marcus: { count: 47, liked: false },
  })
  const [playgroundLang, setPlaygroundLang] = useState<'Node.js' | 'Python' | 'cURL' | 'PHP'>('Node.js')
  const [testSending, setTestSending] = useState(false)
  const [testSent, setTestSent] = useState(false)
  const [monthlyVolume, setMonthlyVolume] = useState(50000)
  const [carouselHovered, setCarouselHovered] = useState(false)
  const [carouselFocused, setCarouselFocused] = useState(false)
  const [carouselPaused, setCarouselPaused] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const logoutMutation = useLogoutMutation()
  const menuTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const activeTestimonial = testimonials[testimonialIndex] || testimonials[0]

  useEffect(() => {
    let active = true
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session', { credentials: 'same-origin' })
        if (!res.ok) return
        const data = await res.json().catch(() => null)
        if (!active) return
        if (data?.isAuthenticated) {
          setIsLoggedIn(true)
          const profileRes = await fetch('/api/proxy/auth/get-profile', {
            credentials: 'same-origin',
            headers: { Accept: 'application/json' },
          }).catch(() => null)
          if (active && profileRes?.ok) {
            const pJson = await profileRes.json().catch(() => null)
            if (pJson?.success && pJson?.data) {
              setUserProfile(pJson.data)
            }
          }
        }
      } catch {
        // Stay in logged-out state on network error
      }
    }
    checkSession()
    return () => {
      active = false
    }
  }, [])

  const handleMarketingSignOut = async () => {
    if (logoutMutation.isPending) return
    try {
      await logoutMutation.mutateAsync()
    } catch {
      authToken.clearClientState()
      authToken.clearUserEmail()
    }
    setIsLoggedIn(false)
    setUserProfile(null)
    setMobileOpen(false)
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleMenuEnter = (item: 'products' | 'resources') => {
    if (menuTimeoutRef.current) {
      clearTimeout(menuTimeoutRef.current)
      menuTimeoutRef.current = null
    }
    setMenu(item)
  }

  const handleMenuLeave = () => {
    if (menuTimeoutRef.current) {
      clearTimeout(menuTimeoutRef.current)
    }
    menuTimeoutRef.current = setTimeout(() => {
      setMenu(null)
    }, 180)
  }

  useEffect(() => {
    if (prefersReducedMotion || carouselPaused || carouselHovered || carouselFocused) return
    const interval = window.setInterval(() => setTestimonialIndex((index) => (index + 1) % testimonials.length), 6500)
    return () => window.clearInterval(interval)
  }, [carouselFocused, carouselHovered, carouselPaused, prefersReducedMotion, testimonialIndex])
  const isHome = page === 'home'
  const info = pageInfo[page] ?? pageInfo.features

  return (
    <main className="marketing-shell">
      <header className={`marketing-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="marketing-nav-wrap">
          <BrandMark productLabel="Email Cloud" />
          <nav className="marketing-nav" aria-label="Main navigation">
            <div
              className="nav-dropdown-wrap"
              onMouseEnter={() => handleMenuEnter('products')}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                className={`nav-link ${menu === 'products' ? 'is-open' : ''}`}
                onClick={() => setMenu(menu === 'products' ? null : 'products')}
                aria-expanded={menu === 'products'}
              >
                Products{' '}
                <ChevronDown
                  size={14}
                  style={{
                    transition: 'transform 0.2s ease',
                    transform: menu === 'products' ? 'rotate(180deg)' : 'none',
                  }}
                />
              </button>
              {menu === 'products' && (
                <div
                  className="nav-dropdown product-dropdown"
                  onMouseEnter={() => handleMenuEnter('products')}
                  onMouseLeave={handleMenuLeave}
                >
                  {products.map(([title, href, description]) => (
                    <Link key={href} href={href} onClick={() => setMenu(null)}>
                      <span>{title}</span>
                      <small>{description}</small>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link className="nav-link" href="/pricing">
              Pricing
            </Link>

            <div
              className="nav-dropdown-wrap"
              onMouseEnter={() => handleMenuEnter('resources')}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                className={`nav-link ${menu === 'resources' ? 'is-open' : ''}`}
                onClick={() => setMenu(menu === 'resources' ? null : 'resources')}
                aria-expanded={menu === 'resources'}
              >
                Resources{' '}
                <ChevronDown
                  size={14}
                  style={{
                    transition: 'transform 0.2s ease',
                    transform: menu === 'resources' ? 'rotate(180deg)' : 'none',
                  }}
                />
              </button>
              {menu === 'resources' && (
                <div
                  className="nav-dropdown"
                  onMouseEnter={() => handleMenuEnter('resources')}
                  onMouseLeave={handleMenuLeave}
                >
                  {resources.map(([title, href]) => (
                    <Link key={href} href={href} onClick={() => setMenu(null)}>
                      {title}
                      <ArrowUpRight size={14} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <div className="marketing-actions">
            <ThemeToggle variant="icon" />
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  className="nav-login"
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  disabled={logoutMutation.isPending}
                  onClick={handleMarketingSignOut}
                >
                  <LogOut size={14} />
                  <span>{logoutMutation.isPending ? 'Signing out…' : 'Sign out'}</span>
                </button>
                <Link className="button button-primary" href="/app/overview">
                  {userProfile?.avatar_url ? (
                    <img
                      src={userProfile.avatar_url}
                      alt={userProfile.full_name || 'Account'}
                      style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <LayoutDashboard size={15} />
                  )}
                  <span>Go to Dashboard</span>
                  <ArrowRight size={15} />
                </Link>
              </>
            ) : (
              <>
                <Link className="nav-login" href="/login">
                  Log in
                </Link>
                <Link className="button button-primary" href="/signup">
                  Get started <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>
          <button
            className="icon-button mobile-nav-trigger"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileOpen && (
          <div className="mobile-nav-panel">
            <Link href="/features" onClick={() => setMobileOpen(false)}>
              Products
            </Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)}>
              Pricing
            </Link>
            <Link href="/documentation" onClick={() => setMobileOpen(false)}>
              Resources
            </Link>
            {isLoggedIn ? (
              <>
                <Link
                  className="button button-primary"
                  href="/app/overview"
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard size={15} /> Go to Dashboard <ArrowRight size={15} />
                </Link>
                <button
                  type="button"
                  onClick={handleMarketingSignOut}
                  disabled={logoutMutation.isPending}
                  style={{
                    background: 'transparent',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    color: '#dc2626',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <LogOut size={15} />
                  <span>{logoutMutation.isPending ? 'Signing out…' : 'Sign out'}</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Log in
                </Link>
                <Link className="button button-primary" href="/signup" onClick={() => setMobileOpen(false)}>
                  Get started <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      {isHome ? <>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow-pill"><Sparkles size={13} /> ONE PLATFORM. EVERY SEND.</div>
            <h1>Email that moves your business <span>forward.</span></h1>
            <p>Build lasting customer relationships and send critical product email from one dependable, developer-friendly platform.</p>
            <div className="hero-actions">
              <Link
                href={isLoggedIn ? '/app/overview' : '/signup'}
                className="button button-primary button-large"
              >
                {isLoggedIn ? 'Go to Dashboard' : 'Start sending for free'} <ArrowRight size={16} />
              </Link>
              <Link
                href={isLoggedIn ? '/app/analytics' : '/app/overview'}
                className="button button-secondary button-large"
              >
                {isLoggedIn ? 'View Analytics' : 'Explore the workspace'} <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="hero-note"><span className="avatar-stack"><i>M</i><i>A</i><i>J</i></span><span>Made for the people behind every message</span></div>
          </div>
          <motion.div className="hero-product" aria-label="Illustrative NanoMailer email performance dashboard" initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, ease: 'easeOut', delay: 0.1 }}>
            <div className="product-window">
              <div className="window-top"><div className="window-dots"><i /><i /><i /></div><span>Workspace overview</span><div className="window-avatar">M</div></div>
              <div className="window-body"><div className="preview-sidebar"><div className="preview-logo"><svg width="24" height="20" viewBox="0 0 40 34" fill="none" style={{ flexShrink: 0 }} aria-hidden="true"><defs><linearGradient id="nmPreviewCloud" x1="2" y1="6" x2="38" y2="32" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#0ea5e9" /><stop offset="55%" stopColor="#1374f8" /><stop offset="100%" stopColor="#2563eb" /></linearGradient></defs><path d="M31.5 14.5C30.8 8.6 25.8 4 19.7 4C14.8 4 10.6 7 8.9 11.3C4.5 11.8 1 15.5 1 20C1 24.9 5 28.8 9.9 28.8H30.5C34.9 28.8 38.5 25.2 38.5 20.8C38.5 16.8 35.4 13.6 31.5 14.5Z" fill="url(#nmPreviewCloud)" /><path d="M12.5 15.5L19.8 20.8L27.1 15.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><rect x="11.5" y="14" width="16.6" height="11" rx="2.2" stroke="#ffffff" strokeWidth="1.8" /></svg><span>Nano<span>Mailer</span></span></div>{['Overview', 'Campaigns', 'Contacts', 'Automations', 'Transactional'].map((item, index) => <div className={`preview-nav ${index === 0 ? 'selected' : ''}`} key={item}><span className="preview-dot" />{item}</div>)}</div>
                <div className="preview-main"><div className="preview-title"><div><small>MONDAY, NOVEMBER 16, 2026</small><h3>Good morning, Alex</h3></div><span className="preview-range">Last 7 days <ChevronDown size={12} /></span></div><div className="preview-metrics"><div><small>Emails sent</small><b>248,532</b><em>↑ 12.8%</em></div><div><small>Delivery rate</small><b>99.2%</b><em>↑ 0.6%</em></div><div><small>Open rate</small><b>42.8%</b><em>↑ 3.4%</em></div></div><div className="preview-chart"><div className="chart-head"><span>Email performance</span><small>Delivered · Opens</small></div><div className="chart-bars">{[36, 52, 45, 69, 58, 83, 72, 92, 66, 78, 55, 72].map((height, index) => <div className="bar-pair" key={index}><i style={{ height: `${height}%` }} /><i style={{ height: `${Math.max(24, height - 20)}%` }} /></div>)}</div><div className="chart-labels"><span>Nov 10</span><span>Nov 13</span><span>Nov 16</span></div></div><div className="preview-lower"><div><small>Recent campaigns</small><p><span className="status-dot blue-dot" /> November product notes <b>42.8%</b></p><p><span className="status-dot green-dot" /> Welcome to NanoMailer <b>38.2%</b></p></div><div className="health-score"><small>Domain health</small><strong>Excellent</strong><div><i /></div><span>All records verified</span></div></div></div>
              </div>
            </div>
            <div className="floating-card floating-delivery"><span className="floating-icon"><Check size={15} /></span><div><b>Delivered</b><small>99.2% this month</small></div><span className="floating-up">+0.6%</span></div>
            <div className="floating-card floating-send"><span className="send-ring"><Send size={15} /></span><div><b>Campaign sent</b><small>2m ago · 8,420 contacts</small></div></div>
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          </motion.div>
        </section>
        <section className="trust-section"><p>BUILT FOR THE TEAMS BUILDING WHAT’S NEXT</p><div className="trust-brands"><span>northstar<span className="trust-mark">/</span></span><span className="trust-serif">juniper</span><span className="trust-mono">mono<span>®</span></span><span className="trust-bold">COASTLINE</span><span className="trust-serif trust-italic">Acme Studio</span></div><small>Illustrative brand names for demonstration only</small></section>
        <section className="section-block features-overview"><div className="section-heading"><div className="eyebrow">THE COMPLETE EMAIL WORKSPACE</div><h2>Everything your email program needs.<br /><span>Nothing it doesn’t.</span></h2><p>From your first newsletter to millions of product notifications, keep the important parts connected.</p></div><div className="feature-card-grid">{featureCards.map(({ icon: Icon, title, text }, index) => <article className="feature-card" key={title}><span className={`feature-icon feature-icon-${index}`}><Icon size={19} /></span><h3>{title}</h3><p>{text}</p><Link href={['/email-marketing', '/automation', '/email-api', '/analytics'][index]}>Explore {['campaigns', 'automation', 'the API', 'analytics'][index]} <ArrowRight size={14} /></Link></article>)}</div></section>
        <section className="split-feature marketing-tint"><div className="split-copy"><div className="eyebrow">MARKETING THAT FEELS HUMAN</div><h2>Good email starts with knowing your audience.</h2><p>Bring contacts and customer data together. Build thoughtful segments, design campaigns that sound like you, and let automation take care of the follow-through.</p><ul><li><Check /> Flexible lists, tags, and segments</li><li><Check /> Reusable templates and campaign drafts</li><li><Check /> Clear performance reporting</li></ul><Link className="text-link" href="/email-marketing">Explore email marketing <ArrowRight size={15} /></Link></div><div className="audience-card"><div className="audience-card-head"><div><small>AUDIENCE OVERVIEW</small><h3>Your audience, in focus.</h3></div><span className="audience-icon"><Layers3 size={17} /></span></div><div className="audience-number"><strong>24,806</strong><span>active contacts</span><em>↑ 8.4%</em></div><div className="segment-list"><div><span className="segment-color segment-blue" /> Engaged customers <b>8,204</b></div><div><span className="segment-color segment-cyan" /> Product updates <b>6,890</b></div><div><span className="segment-color segment-violet" /> New subscribers <b>4,420</b></div><div><span className="segment-color segment-pale" /> Other contacts <b>5,292</b></div></div><div className="audience-foot"><span>Updated moments ago</span><span><ArrowUpRight size={13} /> View segments</span></div></div></section>
        <section className="split-feature infra-feature">
          <div className="infra-visual">
            <div className="infra-card">
              <div className="infra-card-head">
                <div className="code-badge">
                  <Code2 size={17} />
                </div>
                <div className="code-lang-tabs">
                  {(['Node.js', 'Python', 'cURL', 'PHP'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      className={`lang-tab ${playgroundLang === lang ? 'active' : ''}`}
                      onClick={() => setPlaygroundLang(lang)}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="test-api-btn"
                  onClick={() => {
                    setTestSending(true)
                    setTimeout(() => {
                      setTestSending(false)
                      setTestSent(true)
                      setTimeout(() => setTestSent(false), 2500)
                    }, 450)
                  }}
                  disabled={testSending}
                >
                  {testSending ? 'Sending...' : testSent ? '✓ 202 Accepted' : 'Run API Send'}
                </button>
              </div>

              <div className="code-window">
                {playgroundLang === 'Node.js' && (
                  <>
                    <div className="code-line"><i>1</i><span><b>import</b> NanoMailer <b>from</b> <em>&quot;nanomailer&quot;</em>;</span></div>
                    <div className="code-line"><i>2</i><span><b>const</b> client = <b>new</b> NanoMailer(process.env.API_KEY);</span></div>
                    <div className="code-line"><i>3</i><span><b>await</b> client.messages.send({'{'}</span></div>
                    <div className="code-line"><i>4</i><span>&nbsp; from: <em>&quot;hello@updates.nanomailer.com&quot;</em>,</span></div>
                    <div className="code-line"><i>5</i><span>&nbsp; to: <em>&quot;customer@example.com&quot;</em>,</span></div>
                    <div className="code-line"><i>6</i><span>&nbsp; template: <em>&quot;order-shipped&quot;</em>,</span></div>
                    <div className="code-line"><i>7</i><span>&nbsp; data: {'{'} orderId: <em>&quot;#9821&quot;</em> {'}'}</span></div>
                    <div className="code-line"><i>8</i><span>{'}'});</span></div>
                  </>
                )}
                {playgroundLang === 'Python' && (
                  <>
                    <div className="code-line"><i>1</i><span><b>from</b> nanomailer <b>import</b> Client</span></div>
                    <div className="code-line"><i>2</i><span>client = Client(api_key=os.environ[<em>&quot;API_KEY&quot;</em>])</span></div>
                    <div className="code-line"><i>3</i><span>client.messages.send(</span></div>
                    <div className="code-line"><i>4</i><span>&nbsp; from_=<em>&quot;hello@updates.nanomailer.com&quot;</em>,</span></div>
                    <div className="code-line"><i>5</i><span>&nbsp; to=<em>&quot;customer@example.com&quot;</em>,</span></div>
                    <div className="code-line"><i>6</i><span>&nbsp; template=<em>&quot;order-shipped&quot;</em></span></div>
                    <div className="code-line"><i>7</i><span>)</span></div>
                  </>
                )}
                {playgroundLang === 'cURL' && (
                  <>
                    <div className="code-line"><i>1</i><span>curl -X POST https://api.nanomailer.com/v1/messages \</span></div>
                    <div className="code-line"><i>2</i><span>&nbsp; -H <em>&quot;Authorization: Bearer $API_KEY&quot;</em> \</span></div>
                    <div className="code-line"><i>3</i><span>&nbsp; -H <em>&quot;Content-Type: application/json&quot;</em> \</span></div>
                    <div className="code-line"><i>4</i><span>&nbsp; -d <em>&apos;{`{"to":"customer@example.com","template":"order"}`}&apos;</em></span></div>
                  </>
                )}
                {playgroundLang === 'PHP' && (
                  <>
                    <div className="code-line"><i>1</i><span>$client = <b>new</b> NanoMailerClient(getenv(<em>&quot;API_KEY&quot;</em>));</span></div>
                    <div className="code-line"><i>2</i><span>$client-&gt;messages()-&gt;send([</span></div>
                    <div className="code-line"><i>3</i><span>&nbsp; <em>&quot;to&quot;</em> =&gt; <em>&quot;customer@example.com&quot;</em>,</span></div>
                    <div className="code-line"><i>4</i><span>&nbsp; <em>&quot;template&quot;</em> =&gt; <em>&quot;order-shipped&quot;</em></span></div>
                    <div className="code-line"><i>5</i><span>]);</span></div>
                  </>
                )}
              </div>

              <div className="infra-progress">
                <div><span>Status: <b>{testSent ? '202 Accepted' : 'Ready'}</b></span><small>POST /v1/messages</small></div>
                <i />
                <div><span>Latency: <b>14ms</b></span><small>Edge dispatch</small></div>
              </div>
            </div>
            <div className="infra-orb" />
          </div>
          <div className="split-copy">
            <div className="eyebrow">BUILT FOR DEVELOPERS</div>
            <h2>Reliable infrastructure. Clear signals.</h2>
            <p>Send product-critical email through a simple API or SMTP relay, then follow every message through searchable logs and meaningful events.</p>
            <ul>
              <li><Check /> REST API and flexible SMTP</li>
              <li><Check /> Delivery events and webhooks</li>
              <li><Check /> Authenticated domains and API keys</li>
            </ul>
            <Link className="text-link" href="/email-api">Explore developer tools <ArrowRight size={15} /></Link>
          </div>
        </section>
        <section className="automation-section"><div className="section-heading"><div className="eyebrow">A BETTER CUSTOMER JOURNEY</div><h2>From first hello to lifelong customer.</h2><p>Give every customer the right message at the right moment, without adding more busywork.</p></div><div className="journey-flow"><div className="journey-node journey-trigger"><span><Zap size={17} /></span><small>TRIGGER</small><b>New subscriber</b></div><div className="journey-connector"><i /></div><div className="journey-node"><span><Mail size={17} /></span><small>INSTANTLY</small><b>Welcome email</b></div><div className="journey-connector"><i /></div><div className="journey-node"><span className="journey-delay"><ArrowDown size={17} /></span><small>AFTER 2 DAYS</small><b>Share a guide</b></div><div className="journey-connector"><i /></div><div className="journey-node journey-outcome"><span><BarChart3 size={17} /></span><small>IF ENGAGED</small><b>Invite to explore</b></div></div><Link className="text-link journey-link" href="/automation">Explore email automation <ArrowRight size={15} /></Link></section>
        <section className="how-section"><div className="section-heading"><div className="eyebrow">GET STARTED IN A FEW STEPS</div><h2>From setup to a smarter send.</h2><p>Everything you need to go from a new account to useful, measurable email.</p></div><div className="steps-grid">{steps.map(([number, title, description], index) => <article className="step-card" key={number}><span className="step-number">{number}</span><div className="step-line"><i className={index < steps.length - 1 ? 'line-active' : ''} /></div><h3>{title}</h3><p>{description}</p></article>)}</div><div className="steps-cta"><Link href="/signup" className="button button-primary">Set up your workspace <ArrowRight size={15} /></Link><Link href="/documentation" className="text-link">Read the getting started guide</Link></div></section>
        <section className="usecases-section"><div className="usecase-head"><div><div className="eyebrow">A PLATFORM THAT FITS YOUR TEAM</div><h2>Made for the messages that matter.</h2></div><Link href="/features" className="text-link">See all features <ArrowRight size={15} /></Link></div><div className="usecase-grid"><article><span className="usecase-icon"><Sparkles /></span><h3>Growing startups</h3><p>Move quickly with a simple platform that grows with your product.</p></article><article><span className="usecase-icon"><Globe2 /></span><h3>SaaS products</h3><p>Send reliable account, billing, and lifecycle messages as you scale.</p></article><article><span className="usecase-icon"><Layers3 /></span><h3>Commerce teams</h3><p>Connect campaigns, order notifications, and customer data.</p></article><article><span className="usecase-icon"><Code2 /></span><h3>Developers</h3><p>Integrate sending with a clean API and observability built in.</p></article></div></section>
        <section className="integration-strip"><div><div className="eyebrow">FITS YOUR EXISTING STACK</div><h2>Works with the tools you already use.</h2><p>Explore CRM, commerce, automation, and developer integrations.</p></div><div className="integration-icons"><span>H</span><span>S</span><span>z</span><span>∑</span><span>+</span></div><Link href="/integrations" className="button button-secondary">Explore integrations <ArrowRight size={14} /></Link></section>
        <section className="pricing-section">
          <div className="section-heading">
            <div className="eyebrow">SIMPLE, PREDICTABLE PRICING</div>
            <h2>Calculate pricing for your sending volume.</h2>
            <p>Slide to estimate monthly cost based on how many emails you send.</p>
          </div>

          {/* Interactive Volume Slider */}
          <div className="pricing-calculator-card">
            <div className="calc-top-row">
              <div>
                <small className="calc-label">MONTHLY SENDING VOLUME</small>
                <div className="calc-volume-display">
                  <b>{monthlyVolume.toLocaleString()}</b>
                  <span>emails / month</span>
                </div>
              </div>
              <div className="calc-price-display">
                <small className="calc-label">ESTIMATED PRICE</small>
                <div className="calc-price-number">
                  <b>${monthlyVolume <= 10000 ? '0' : monthlyVolume <= 50000 ? '49' : monthlyVolume <= 100000 ? '89' : monthlyVolume <= 250000 ? '199' : monthlyVolume <= 500000 ? '349' : '649'}</b>
                  <span>/ month</span>
                </div>
              </div>
            </div>

            <div className="calc-slider-wrap">
              <input
                type="range"
                min="5000"
                max="1000000"
                step="5000"
                value={monthlyVolume}
                onChange={(e) => setMonthlyVolume(parseInt(e.target.value))}
                className="volume-range-input"
              />
              <div className="slider-ticks-row">
                <span>10k (Free)</span>
                <span>50k ($49)</span>
                <span>100k ($89)</span>
                <span>250k ($199)</span>
                <span>500k ($349)</span>
                <span>1M+ (Scale)</span>
              </div>
            </div>
          </div>

          <div className="pricing-grid">
            <article className={`price-card ${monthlyVolume <= 10000 ? 'price-featured' : ''}`}>
              <small>STARTER</small>
              <h3>For getting going</h3>
              <p>Try the essentials and find your rhythm.</p>
              <div className="price-value"><b>Free</b><span>forever</span></div>
              <ul>
                <li><Check /> Up to 10,000 emails / mo</li>
                <li><Check /> Visual & HTML campaign editors</li>
                <li><Check /> REST API, Webhooks & SMTP</li>
              </ul>
              <Link href="/signup" className="button button-secondary full-button">Start free</Link>
            </article>

            <article className={`price-card ${monthlyVolume > 10000 && monthlyVolume <= 100000 ? 'price-featured' : ''}`}>
              <div className="popular-label">RECOMMENDED</div>
              <small>GROWTH</small>
              <h3>For teams in motion</h3>
              <p>Higher volume, visual automations, and CRM deals.</p>
              <div className="price-value"><b>${monthlyVolume <= 50000 ? '49' : '89'}</b><span>/ month</span></div>
              <ul>
                <li><Check /> Up to {monthlyVolume <= 50000 ? '50,000' : '100,000'} emails / mo</li>
                <li><Check /> Visual Automation Flowcharts</li>
                <li><Check /> Multi-channel SMS & WhatsApp</li>
                <li><Check /> Email Validation & Hygiene</li>
              </ul>
              <Link href="/signup" className="button button-primary full-button">Choose Growth</Link>
            </article>

            <article className={`price-card ${monthlyVolume > 100000 ? 'price-featured' : ''}`}>
              <small>ENTERPRISE SCALE</small>
              <h3>For high-volume sending</h3>
              <p>Dedicated deliverability suite and SLA guarantee.</p>
              <div className="price-value"><b>${monthlyVolume <= 250000 ? '199' : monthlyVolume <= 500000 ? '349' : '649'}</b><span>/ month</span></div>
              <ul>
                <li><Check /> {monthlyVolume.toLocaleString()}+ emails / mo</li>
                <li><Check /> Dedicated IP & Automated Warmup</li>
                <li><Check /> Seed List Inbox Placement Suite</li>
                <li><Check /> 24/7 Priority deliverability engineer</li>
              </ul>
              <Link href="/contact-us" className="button button-secondary full-button">Talk to our team</Link>
            </article>
          </div>
          <p className="pricing-note">Illustrative volume calculator for this frontend demo. Plans and limits are not active billing offers.</p>
        </section>

        {/* Platform Services & Capabilities Showcase */}
        <section className="section-block services-showcase-section" id="platform-services">
          <div className="section-heading text-center">
            <div className="eyebrow"><Sparkles size={13} /> OUR SERVICES & CAPABILITIES</div>
            <h2>Everything you need to send, automate, and scale.</h2>
            <p>From visual campaign design and developer APIs to real-time verification, omnichannel SMS, and deliverability tools — explore our complete platform services.</p>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="services-filter-bar">
            <button
              type="button"
              className={`service-filter-pill ${serviceCategory === 'all' ? 'active' : ''}`}
              onClick={() => setServiceCategory('all')}
            >
              All Services <span className="pill-count">{platformServices.length}</span>
            </button>
            <button
              type="button"
              className={`service-filter-pill ${serviceCategory === 'marketing' ? 'active' : ''}`}
              onClick={() => setServiceCategory('marketing')}
            >
              Campaigns & Marketing <span className="pill-count">2</span>
            </button>
            <button
              type="button"
              className={`service-filter-pill ${serviceCategory === 'developer' ? 'active' : ''}`}
              onClick={() => setServiceCategory('developer')}
            >
              Developer Infrastructure <span className="pill-count">{platformServices.filter((s) => s.category === 'developer').length}</span>
            </button>
            <button
              type="button"
              className={`service-filter-pill ${serviceCategory === 'deliverability' ? 'active' : ''}`}
              onClick={() => setServiceCategory('deliverability')}
            >
              Deliverability & Hygiene <span className="pill-count">{platformServices.filter((s) => s.category === 'deliverability').length}</span>
            </button>
            {/*
            <button
              type="button"
              className={`service-filter-pill ${serviceCategory === 'omnichannel' ? 'active' : ''}`}
              onClick={() => setServiceCategory('omnichannel')}
            >
              Omnichannel & CRM <span className="pill-count">2</span>
            </button>
            */}
          </div>

          {/* Services Cards Grid */}
          <div className="services-cards-grid">
            {platformServices
              .filter((item) => serviceCategory === 'all' || item.category === serviceCategory)
              .map((service) => {
                const IconComponent = service.icon
                return (
                  <article key={service.id} className="service-showcase-card">
                    <div className="service-card-header">
                      <div className="service-icon-wrapper" style={{ backgroundColor: `${service.color}15`, color: service.color }}>
                        <IconComponent size={24} />
                      </div>
                      <div className="service-badges">
                        <span className="service-badge-category">{service.categoryLabel}</span>
                        <span className="service-badge-sub">{service.badge}</span>
                      </div>
                    </div>

                    <div className="service-card-body">
                      <h3 className="service-card-title">{service.title}</h3>
                      <p className="service-card-desc">{service.description}</p>

                      <div className="service-features-list">
                        {service.features.map((feat, idx) => (
                          <div key={idx} className="service-feature-item">
                            <CheckCircle2 size={16} className="feature-check-icon" style={{ color: service.color }} />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="service-card-footer">
                      <div className="service-metric-chip">
                        <span>{service.metric}</span>
                      </div>
                      <Link href={service.link} className="service-action-link">
                        <span>{service.ctaText}</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                )
              })}
          </div>

          {/* Enterprise Trust & Infrastructure Ribbon */}
          <div className="services-infrastructure-ribbon">
            <div className="ribbon-item">
              <div className="ribbon-icon">⚡</div>
              <div>
                <strong>99.99% Uptime SLA</strong>
                <p>Enterprise sending reliability</p>
              </div>
            </div>
            <div className="ribbon-item">
              <div className="ribbon-icon">🛡️</div>
              <div>
                <strong>Automated IP Warmup</strong>
                <p>Safeguards sender reputation</p>
              </div>
            </div>
            <div className="ribbon-item">
              <div className="ribbon-icon">🔒</div>
              <div>
                <strong>GDPR & ISO Compliant</strong>
                <p>Zero data leakage guarantee</p>
              </div>
            </div>
            <div className="ribbon-item">
              <div className="ribbon-icon">🎧</div>
              <div>
                <strong>24/7 Deliverability Postmasters</strong>
                <p>Dedicated engineer support</p>
              </div>
            </div>
          </div>
        </section>
        {/* Customer Stories Section (commented out)
        <section
          className="testimonial-section-enhanced"
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer stories and testimonials"
          onMouseEnter={() => setCarouselHovered(true)}
          onMouseLeave={() => setCarouselHovered(false)}
          onFocusCapture={() => setCarouselFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCarouselFocused(false)
          }}
        >
          <div className="testimonial-container">
            Section Heading
            <div className="section-heading text-center">
              <div className="eyebrow"><Sparkles size={13} /> CUSTOMER STORIES & EXPERIENCES</div>
              <h2>Loved by teams scaling their sending.</h2>
              <p>From high-velocity marketing campaigns to critical API notifications, see why fast-growing companies trust NanoMailer.</p>
            </div>

            Interactive Category Filter Pills
            <div className="testimonial-category-tabs" role="tablist" aria-label="Filter stories by category">
              {testimonialCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(category)
                    if (category !== 'All Stories') {
                      const matchingIdx = testimonials.findIndex((t) => t.category === category)
                      if (matchingIdx !== -1) setTestimonialIndex(matchingIdx)
                    }
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            Main Interactive Showcase Grid
            <div className="testimonial-interactive-layout">
              Left / Featured Spotlight Card
              <div className="spotlight-card-wrapper">
                <motion.div
                  key={activeTestimonial.id}
                  className="spotlight-card"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3, ease: 'easeOut' }}
                >
                  Spotlight Top Bar
                  <div className="spotlight-card-head">
                    <div className="spotlight-rating-wrap">
                      <div className="stars-row" aria-label="5 out of 5 stars">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={16} className="star-icon" />
                        ))}
                      </div>
                      <span className="rating-score">5.0 / 5.0</span>
                    </div>

                    <div className="spotlight-badges">
                      <span className="verified-badge">
                        <CheckCircle2 size={13} /> Verified User
                      </span>
                      <span className="category-tag-badge">{activeTestimonial.highlightTag}</span>
                    </div>
                  </div>

                  Quote Body
                  <div className="spotlight-quote-body">
                    <Quote className="quote-watermark" size={48} aria-hidden="true" />
                    <blockquote className="spotlight-quote">
                      “{activeTestimonial.quote}”
                    </blockquote>
                  </div>

                  Impact Metric Banner
                  <div className="spotlight-metric-banner">
                    <div className="metric-icon-wrap">
                      <TrendingUp size={20} />
                    </div>
                    <div className="metric-details">
                      <span className="metric-number">{activeTestimonial.metric}</span>
                      <span className="metric-label">{activeTestimonial.metricLabel}</span>
                    </div>
                    <div className="metric-company-pill">
                      <Building2 size={13} /> {activeTestimonial.company}
                    </div>
                  </div>

                  Key Features Tags
                  <div className="spotlight-tags-row">
                    <span className="tags-label">Key features used:</span>
                    <div className="tags-pills-wrap">
                      {activeTestimonial.tags.map((tag) => (
                        <span key={tag} className="feature-pill">{tag}</span>
                      ))}
                    </div>
                  </div>

                  Spotlight Footer
                  <div className="spotlight-card-footer">
                    <div className="spotlight-author-info">
                      <div
                        className="spotlight-avatar"
                        style={{ background: activeTestimonial.avatarGradient }}
                      >
                        {activeTestimonial.initials}
                      </div>
                      <div>
                        <h4 className="author-name">{activeTestimonial.name}</h4>
                        <p className="author-role">{activeTestimonial.role} · {activeTestimonial.company}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`helpful-story-btn ${storyLikes[activeTestimonial.id]?.liked ? 'liked' : ''}`}
                      onClick={() => {
                        setStoryLikes((prev) => {
                          const curr = prev[activeTestimonial.id] || { count: 0, liked: false }
                          return {
                            ...prev,
                            [activeTestimonial.id]: {
                              count: curr.liked ? curr.count - 1 : curr.count + 1,
                              liked: !curr.liked,
                            },
                          }
                        })
                      }}
                      title="Give appreciation to this customer story"
                    >
                      <ThumbsUp size={14} />
                      <span>{storyLikes[activeTestimonial.id]?.liked ? 'Appreciated' : 'Helpful story'}</span>
                      <span className="likes-counter">({storyLikes[activeTestimonial.id]?.count ?? 0})</span>
                    </button>
                  </div>
                </motion.div>
              </div>

              Right / Interactive Stories List
              <div className="story-selector-column">
                <div className="story-selector-header">
                  <span className="selector-title">Customer Stories</span>
                  <span className="story-counter">Story {testimonialIndex + 1} of {testimonials.length}</span>
                </div>

                <div className="story-cards-list">
                  {testimonials.map((item, idx) => {
                    const isCurrent = testimonialIndex === idx
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`story-selector-card ${isCurrent ? 'is-active' : ''}`}
                        onClick={() => {
                          setTestimonialIndex(idx)
                          if (selectedCategory !== 'All Stories' && item.category !== selectedCategory) {
                            setSelectedCategory('All Stories')
                          }
                        }}
                        aria-pressed={isCurrent}
                      >
                        <div className="selector-card-top">
                          <div className="selector-avatar" style={{ background: item.avatarGradient }}>
                            {item.initials}
                          </div>
                          <div className="selector-meta">
                            <b>{item.name}</b>
                            <small>{item.role} · {item.company}</small>
                          </div>
                          <span className="selector-metric-chip">{item.metric}</span>
                        </div>
                        <p className="selector-quote-preview">“{item.quote}”</p>
                        <div className="selector-card-footer">
                          <span className="selector-category">{item.category}</span>
                          <span className="selector-arrow">
                            {isCurrent ? <strong className="viewing-pill">Viewing</strong> : <span className="read-action">Read story <ArrowRight size={12} /></span>}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                Carousel Controls Bar
                <div className="testimonial-controls-bar">
                  <div className="nav-buttons-group">
                    <button
                      type="button"
                      className="ctrl-btn"
                      aria-label="Previous story"
                      onClick={() => setTestimonialIndex((index) => (index - 1 + testimonials.length) % testimonials.length)}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <div className="step-dots-group">
                      {testimonials.map((t, idx) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`step-dot ${testimonialIndex === idx ? 'active' : ''}`}
                          aria-label={`Jump to ${t.name}'s story`}
                          onClick={() => setTestimonialIndex(idx)}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      className="ctrl-btn"
                      aria-label="Next story"
                      onClick={() => setTestimonialIndex((index) => (index + 1) % testimonials.length)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="ctrl-pause-btn"
                    aria-label={carouselPaused ? 'Resume auto-rotation' : 'Pause auto-rotation'}
                    onClick={() => setCarouselPaused(!carouselPaused)}
                  >
                    {carouselPaused ? <Play size={13} /> : <Pause size={13} />}
                    <span>{carouselPaused ? 'Play' : 'Pause'}</span>
                  </button>
                </div>
              </div>
            </div>

            Bottom Trust & Reliability Ribbon
            <div className="testimonial-trust-ribbon">
              <div className="trust-stat-box">
                <strong>99.98%</strong>
                <span>Global Inbox Delivery</span>
              </div>
              <div className="trust-stat-divider" />
              <div className="trust-stat-box">
                <strong>120M+</strong>
                <span>Emails Delivered Monthly</span>
              </div>
              <div className="trust-stat-divider" />
              <div className="trust-stat-box">
                <strong>4.9 / 5.0</strong>
                <span>Customer CSAT Score</span>
              </div>
              <div className="trust-stat-divider" />
              <div className="trust-stat-box">
                <strong>&lt; 20ms</strong>
                <span>Webhook Dispatch Speed</span>
              </div>
            </div>
          </div>
        </section>
        */}
        <section className="faq-section"><div className="faq-intro"><div className="eyebrow">GOOD QUESTIONS</div><h2>Curious? Start here.</h2><p>Still have questions? Our team can help you find the right setup.</p><Link href="/contact-us" className="text-link">Talk to us <ArrowRight size={15} /></Link></div><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ArrowDown size={16} /></summary><p>{answer}</p></details>)}</div></section>
        <section className="final-cta"><div className="cta-glow" /><div className="eyebrow">YOUR NEXT GREAT SEND STARTS HERE</div><h2>Make your next email<br />a little more meaningful.</h2><p>Bring campaigns and product email together in one workspace built around your team.</p><form className="cta-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}><label className="sr-only" htmlFor="cta-email">Work email</label><input id="cta-email" type="email" placeholder="Enter your work email" value={email} onChange={(event) => setEmail(event.target.value)} required /><button className="button button-white" type="submit">{submitted ? 'You’re on the list' : 'Get started'} <ArrowRight size={15} /></button></form><small>No credit card required · Frontend demo only</small></section>
      </> : <section className="secondary-page"><div className="secondary-hero"><div className="secondary-copy"><div className="eyebrow">{info.eyebrow.toUpperCase()}</div><h1>{info.title}</h1><p>{info.description}</p><div className="hero-actions"><Link href="/signup" className="button button-primary button-large">Get started <ArrowRight size={15} /></Link><Link href="/app/overview" className="button button-secondary button-large">Open demo workspace <ArrowUpRight size={15} /></Link></div></div><div className="secondary-preview"><div className="secondary-preview-icon"><Mail size={26} /></div><h3>One place for every send.</h3><p>Campaigns, automation, API, SMTP, and delivery insights work better together.</p><div className="secondary-preview-stats"><span><b>99.2%</b><small>delivery rate</small></span><span><b>42.8%</b><small>open rate</small></span><span><b>24/7</b><small>visibility</small></span></div></div></div><div className="secondary-content"><div className="secondary-feature-grid">{info.bullets.map((bullet, index) => <article key={bullet}><span className="feature-icon"><Check size={18} /></span><h3>{bullet}</h3><p>Keep your team moving with a clear, connected workflow designed to make email easier to manage.</p><Link href={index === 0 ? '/app/campaigns' : index === 1 ? '/app/domains' : '/app/analytics'}>Explore in workspace <ArrowRight size={14} /></Link></article>)}</div><section className="secondary-how"><div className="eyebrow">HOW IT WORKS</div><h2>A clear path from setup to insight.</h2><div className="secondary-step-row">{steps.slice(0, 4).map(([number, title]) => <div key={number}><span>{number}</span><b>{title}</b></div>)}</div></section>{page === 'pricing' && <div className="secondary-pricing"><h2>Plans made for your next stage</h2><div className="pricing-grid">{['Starter · Free', 'Growth · $49 / month', 'Scale · Let’s talk'].map((plan) => <article className="price-card" key={plan}><small>NANOMAILER</small><h3>{plan}</h3><p>Illustrative plan details for the frontend demo.</p><Link href="/signup" className="button button-primary full-button">Get started</Link></article>)}</div></div>}</div><div className="secondary-cta"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Let’s make email work better.</h2></div><Link href="/signup" className="button button-primary">Create your workspace <ArrowRight size={15} /></Link></div></section>}
      <footer className="marketing-footer"><div className="footer-main"><div className="footer-brand"><BrandMark productLabel="Email Cloud" /><p>Better customer communication, from the first campaign to the latest API event.</p><span className="footer-sample">A NanoMailer product concept</span></div><div className="footer-column"><b>Product</b>{products.map(([title, href]) => <Link href={href} key={href}>{title}</Link>)}<Link href="/pricing">Pricing</Link></div><div className="footer-column"><b>Resources</b>{resources.map(([title, href]) => <Link href={href} key={href}>{title}</Link>)}<Link href="/faq">FAQ</Link></div><div className="footer-column"><b>Company</b><Link href="/about-us">About us</Link><Link href="/contact-us">Contact</Link><Link href="/privacy-policy">Privacy</Link><Link href="/terms-conditions">Terms</Link></div></div><div className="footer-bottom"><span>© 2026 NanoMailer. NanoMailer is a frontend product concept.</span><span><ShieldCheck size={14} /> Built for thoughtful sending</span></div></footer>
    </main>
  )
}
