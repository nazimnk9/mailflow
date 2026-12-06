import type React from 'react'
import {
  Code,
  Columns2,
  Columns3,
  Heading1,
  Image as ImageIcon,
  Info,
  LayoutTemplate,
  Minus,
  MousePointerClick,
  Quote,
  Share2,
  ShieldCheck,
  Space,
  Type,
  Video,
} from '@/components/solar-icons'
import { EMAIL_TEMPLATES } from '@/lib/email-templates'

export type EmailBlockType =
  | 'header'
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'two_column'
  | 'three_column'
  | 'callout'
  | 'quote'
  | 'video'
  | 'divider'
  | 'spacer'
  | 'social'
  | 'footer'
  | 'html'

export interface EmailBlock {
  id: string
  type: EmailBlockType
  data: Record<string, any>
}

// Block palette definitions
export const BLOCK_CATALOG: {
  type: EmailBlockType
  label: string
  category: 'Typography' | 'Media & Actions' | 'Layout' | 'Structure'
  description: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  defaultData: Record<string, any>
}[] = [
  {
    type: 'header',
    label: 'Brand Header',
    category: 'Typography',
    description: 'Logo banner or brand company name',
    icon: LayoutTemplate,
    defaultData: {
      brandName: 'NanoMailer',
      tagline: 'High-Performance Email Infrastructure',
      logoUrl: '',
      logoHeight: 44,
      align: 'center',
      bgColor: '#ffffff',
      textColor: '#0f172a',
      taglineColor: '#64748b',
      paddingY: 24,
    },
  },
  {
    type: 'heading',
    label: 'Heading Title',
    category: 'Typography',
    description: 'Prominent headline for your message',
    icon: Heading1,
    defaultData: {
      text: 'Exciting News: Our Platform Is Live!',
      level: 'h1',
      fontSize: 26,
      fontWeight: 'bold',
      lineHeight: 1.3,
      align: 'center',
      color: '#0f172a',
      bgColor: '#ffffff',
      paddingTop: 20,
      paddingBottom: 10,
    },
  },
  {
    type: 'text',
    label: 'Paragraph Text',
    category: 'Typography',
    description: 'Formatted multi-line body content',
    icon: Type,
    defaultData: {
      content:
        'We are thrilled to announce our latest release. Built for teams that demand sub-second delivery, guaranteed uptime, and automated subscriber engagement.',
      fontSize: 15,
      lineHeight: 1.6,
      align: 'left',
      color: '#475569',
      bgColor: '#ffffff',
      paddingY: 12,
    },
  },
  {
    type: 'quote',
    label: 'Customer Testimonial',
    category: 'Typography',
    description: 'Quote card with author, title, avatar and stars',
    icon: Quote,
    defaultData: {
      quote:
        '“NanoMailer reduced our bounce rate by 84% in just 3 weeks. The inbox delivery rate is remarkable.”',
      author: 'Sarah Lind',
      role: 'VP Engineering at CloudFlow',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      stars: 5,
      bgColor: '#f8fafc',
      textColor: '#0f172a',
      align: 'left',
      borderRadius: 8,
    },
  },
  {
    type: 'button',
    label: 'Call to Action',
    category: 'Media & Actions',
    description: 'High-converting link button',
    icon: MousePointerClick,
    defaultData: {
      text: 'Explore Platform Features →',
      url: 'https://app.nanomailer.art',
      bgColor: '#1374f8',
      textColor: '#ffffff',
      fontSize: 15,
      borderRadius: 8,
      align: 'center',
      paddingY: 12,
      paddingX: 28,
      fullWidth: false,
    },
  },
  {
    type: 'image',
    label: 'Hero Banner Image',
    category: 'Media & Actions',
    description: 'High-resolution image or banner',
    icon: ImageIcon,
    defaultData: {
      url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1000&auto=format&fit=crop&q=80',
      alt: 'Platform Overview',
      link: '',
      borderRadius: 8,
      width: '100%',
      align: 'center',
      caption: '',
      paddingY: 14,
    },
  },
  {
    type: 'video',
    label: 'Video Preview Card',
    category: 'Media & Actions',
    description: 'Video thumbnail with play button overlay',
    icon: Video,
    defaultData: {
      thumbnailUrl:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://www.youtube.com',
      title: 'Watch Product Walkthrough & Setup Demo',
      duration: '3:20',
      showPlayButton: true,
      align: 'center',
    },
  },
  {
    type: 'two_column',
    label: '2-Column Product Grid',
    category: 'Layout',
    description: 'Side-by-side content or feature boxes',
    icon: Columns2,
    defaultData: {
      col1Title: 'Sub-second Relay',
      col1Text: 'Global IP pools optimized for rapid inbox arrival.',
      col1Img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&auto=format&fit=crop&q=80',
      col1BtnText: '',
      col1Link: '',
      col2Title: 'Live Insights',
      col2Text: 'Real-time open and click telemetry with webhook streams.',
      col2Img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&auto=format&fit=crop&q=80',
      col2BtnText: '',
      col2Link: '',
      cardBgColor: '#f8fafc',
      cardBorderColor: '#e2e8f0',
      titleColor: '#0f172a',
      textColor: '#64748b',
      btnBgColor: '#1374f8',
      btnTextColor: '#ffffff',
      borderRadius: 8,
    },
  },
  {
    type: 'three_column',
    label: '3-Column Features',
    category: 'Layout',
    description: 'Key highlights in 3 responsive columns',
    icon: Columns3,
    defaultData: {
      col1Title: '⚡ 99.9% Uptime',
      col1Text: 'Redundant clusters with instant failover.',
      col1Img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&auto=format&fit=crop&q=80',
      col1BtnText: '',
      col1Link: '',
      col2Title: '🔒 Automated DMARC',
      col2Text: 'Full SPF, DKIM, and BIMI protection.',
      col2Img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&auto=format&fit=crop&q=80',
      col2BtnText: '',
      col2Link: '',
      col3Title: '📈 Engagement Growth',
      col3Text: 'Audience tagging and smart lists.',
      col3Img: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&auto=format&fit=crop&q=80',
      col3BtnText: '',
      col3Link: '',
      cardBgColor: '#f8fafc',
      cardBorderColor: '#e2e8f0',
      titleColor: '#0f172a',
      textColor: '#64748b',
      borderRadius: 8,
    },
  },
  {
    type: 'callout',
    label: 'Callout Alert Box',
    category: 'Structure',
    description: 'Highlighted tip, notice or badge',
    icon: Info,
    defaultData: {
      title: 'Growth Tip for Senders',
      text: 'Segmenting your audience tags before sending improves inbox placement by up to 34%.',
      bgColor: '#eff6ff',
      borderColor: '#3b82f6',
      titleColor: '#0f172a',
      textColor: '#334155',
      borderRadius: 6,
      iconEmoji: '💡',
    },
  },
  {
    type: 'divider',
    label: 'Divider Line',
    category: 'Structure',
    description: 'Subtle separator line',
    icon: Minus,
    defaultData: {
      color: '#e2e8f0',
      thickness: 1,
      style: 'solid',
      width: '100%',
      spacing: 24,
    },
  },
  {
    type: 'spacer',
    label: 'Spacer Gap',
    category: 'Structure',
    description: 'Adjustable vertical blank spacing',
    icon: Space,
    defaultData: {
      height: 24,
      bgColor: 'transparent',
    },
  },
  {
    type: 'social',
    label: 'Social Follow Icons',
    category: 'Structure',
    description: 'Links to Twitter/X, LinkedIn, GitHub',
    icon: Share2,
    defaultData: {
      align: 'center',
      twitter: 'https://x.com',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      facebook: '',
      instagram: '',
      youtube: '',
      website: '',
      linkColor: '#1374f8',
    },
  },
  {
    type: 'footer',
    label: 'Compliance Footer',
    category: 'Structure',
    description: 'Physical address & unsubscribe merge tag',
    icon: ShieldCheck,
    defaultData: {
      companyName: 'NanoMailer Inc.',
      address: '100 Tech Blvd, Suite 400, San Francisco, CA 94105',
      unsubscribeText: 'Unsubscribe from these emails: {{unsubscribe_link}}',
      copyright: '© 2026 NanoMailer. All rights reserved.',
      color: '#94a3b8',
      bgColor: '#f8fafc',
      align: 'center',
      borderTop: true,
    },
  },
  {
    type: 'html',
    label: 'Custom HTML Embed',
    category: 'Structure',
    description: 'Raw HTML code, custom tables, or embeds',
    icon: Code,
    defaultData: {
      code: '<div style="padding: 18px; border: 1px dashed #cbd5e1; border-radius: 8px; text-align: center; color: #475569;">Custom HTML snippet or interactive embed</div>',
      bgColor: '#ffffff',
      padding: 16,
    },
  },
]

// Preset templates for quick-start in visual builder
export const STARTER_LAYOUTS: {
  id: string
  name: string
  tag: string
  blocks: Omit<EmailBlock, 'id'>[]
}[] = [
  {
    id: 'saas-launch',
    name: 'Product Launch & Feature Announcement',
    tag: 'Feature Release',
    blocks: [
      {
        type: 'header',
        data: {
          brandName: 'NanoMailer',
          tagline: "WHAT'S NEW IN V2.4",
          logoUrl: '',
          align: 'center',
          bgColor: '#ffffff',
          textColor: '#1374f8',
          taglineColor: '#3654d8',
          paddingY: 24,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'Supercharge your deliverability with AI insights',
          level: 'h1',
          fontSize: 26,
          fontWeight: 'bold',
          lineHeight: 1.25,
          align: 'left',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 28,
          paddingBottom: 10,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'Hey {{first_name}},\n\nWe’ve spent the last 3 months redesigning how messages get routed. Today, we’re thrilled to unveil our new intelligent deliverability engine.',
          fontSize: 15,
          lineHeight: 1.6,
          color: '#475569',
          align: 'left',
          bgColor: '#ffffff',
          paddingY: 10,
        },
      },
      {
        type: 'callout',
        data: {
          title: '99.98% Inbox Placement',
          text: 'Proprietary reputation warming and adaptive sending rate limits ensure your campaigns always bypass spam filters.',
          iconEmoji: '🚀',
          bgColor: '#0b1a32',
          borderColor: '#3b82f6',
          titleColor: '#ffffff',
          textColor: '#cbd5e1',
          borderRadius: 10,
        },
      },
      {
        type: 'three_column',
        data: {
          cardBgColor: '#f8fafc',
          cardBorderColor: '#edf2f7',
          borderRadius: 8,
          titleColor: '#0f172a',
          textColor: '#64748b',
          col1Title: '⚡ Smart Queueing',
          col1Text: 'Dynamically paces throughput for Gmail, Outlook, and Yahoo.',
          col2Title: '🛡️ Reputation Shield',
          col2Text: 'Automated DNS health checks notify you before SPF/DKIM issues.',
          col3Title: '📊 Fast Webhooks',
          col3Text: 'Sub-second opened, clicked, and bounced event streams.',
        },
      },
      {
        type: 'button',
        data: {
          text: 'Explore New Features Now →',
          url: 'https://app.nanomailer.com/campaigns',
          bgColor: '#1374f8',
          textColor: '#ffffff',
          fontSize: 14,
          borderRadius: 8,
          align: 'center',
          paddingY: 14,
          paddingX: 32,
          fullWidth: false,
        },
      },
      {
        type: 'quote',
        data: {
          quote: 'NanoMailer reduced our bounce rate by 84% in just 3 weeks. The reliability is unmatched.',
          author: 'Sarah Lind',
          role: 'VP Engineering at CloudFlow',
          avatar: '',
          stars: 5,
          bgColor: '#f0f7ff',
          textColor: '#1e3a8a',
          align: 'left',
          borderRadius: 8,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Cloud Inc.',
          address: '100 Montgomery St, Suite 1200 · San Francisco, CA',
          unsubscribeText: 'Unsubscribe from product updates: {{unsubscribe_link}}',
          copyright: '© 2026 NanoMailer Cloud Inc. All rights reserved.',
          color: '#94a3b8',
          bgColor: '#f8fafc',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
  {
    id: 'flash-sale',
    name: 'Flash Sale & Limited Discount',
    tag: 'Promotion',
    blocks: [
      {
        type: 'callout',
        data: {
          title: '⚡ 48-Hour Flash Sale · Offer Ends Wednesday',
          text: 'Exclusive seasonal discount on dedicated IP pools and enterprise clusters.',
          iconEmoji: '🔥',
          bgColor: '#ea580c',
          borderColor: '#c2410c',
          titleColor: '#ffffff',
          textColor: '#ffedd5',
          borderRadius: 0,
        },
      },
      {
        type: 'callout',
        data: {
          title: 'ANNUAL UPGRADE PROMOTION',
          text: 'Lock in 40% off your email infrastructure for the next 12 months with our biggest discount of the season.',
          iconEmoji: '🏷️',
          bgColor: '#ffedd5',
          borderColor: '#ea580c',
          titleColor: '#c2410c',
          textColor: '#9a3412',
          borderRadius: 20,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'SAVE 40% ON ALL PLANS',
          level: 'h1',
          fontSize: 32,
          fontWeight: 'extrabold',
          lineHeight: 1.15,
          align: 'center',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 24,
          paddingBottom: 8,
        },
      },
      {
        type: 'callout',
        data: {
          title: 'PROMO CODE: METRO40',
          text: 'Enter this voucher at checkout to redeem 40% off any annual subscription tier.',
          iconEmoji: '🎟️',
          bgColor: '#f8fafc',
          borderColor: '#ea580c',
          titleColor: '#c2410c',
          textColor: '#475569',
          borderRadius: 10,
        },
      },
      {
        type: 'two_column',
        data: {
          cardBgColor: '#fffaf5',
          cardBorderColor: '#fed7aa',
          borderRadius: 10,
          titleColor: '#0f172a',
          textColor: '#475569',
          btnBgColor: '#ea580c',
          btnTextColor: '#ffffff',
          col1Title: 'GROWTH PLAN · $29/mo',
          col1Text: '50,000 emails/mo, Custom domain SPF/DKIM, Full analytics & export tools.',
          col1BtnText: 'Select Growth',
          col1Link: 'https://app.nanomailer.com/billing',
          col2Title: 'SCALE PLAN · $119/mo (POPULAR)',
          col2Text: '250,000 emails/mo, Dedicated IP address, Priority 24/7 deliverability relay.',
          col2BtnText: 'Select Scale',
          col2Link: 'https://app.nanomailer.com/billing',
        },
      },
      {
        type: 'button',
        data: {
          text: 'Claim Your 40% Off Today →',
          url: 'https://app.nanomailer.com/billing/plans',
          bgColor: '#ea580c',
          textColor: '#ffffff',
          fontSize: 16,
          borderRadius: 8,
          align: 'center',
          paddingY: 15,
          paddingX: 36,
          fullWidth: true,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Promotions',
          address: 'Offer valid on annual billing cycles only.',
          unsubscribeText: 'Unsubscribe from promotional offers: {{unsubscribe_link}}',
          copyright: '30-Day Money-Back Guarantee · Cancel Anytime',
          color: '#a8a29e',
          bgColor: '#fafaf9',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
  {
    id: 'webinar-invite',
    name: 'Live Product Webinar Invitation',
    tag: 'Webinar',
    blocks: [
      {
        type: 'callout',
        data: {
          title: 'LIVE MASTERCLASS · DEC 3',
          text: 'Interactive tactical workshop for engineering & growth teams.',
          iconEmoji: '🎙️',
          bgColor: '#ede9fe',
          borderColor: '#7c3aed',
          titleColor: '#6d28d9',
          textColor: '#5b21b6',
          borderRadius: 6,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'Scaling from 10k to 10M Emails Without Landing in Spam',
          level: 'h1',
          fontSize: 26,
          fontWeight: 'bold',
          lineHeight: 1.25,
          align: 'left',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 20,
          paddingBottom: 10,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'Join us for an exclusive 45-minute tactical masterclass where we break down the exact sending reputation protocols used by top SaaS platforms.',
          fontSize: 15,
          lineHeight: 1.6,
          color: '#475569',
          align: 'left',
          bgColor: '#ffffff',
          paddingY: 8,
        },
      },
      {
        type: 'three_column',
        data: {
          cardBgColor: '#faf5ff',
          cardBorderColor: '#f3e8ff',
          borderRadius: 8,
          titleColor: '#7c3aed',
          textColor: '#1e1b4b',
          col1Title: 'DATE',
          col1Text: 'Thursday, Dec 3',
          col2Title: 'TIME',
          col2Text: '2:00 PM EST',
          col3Title: 'DURATION',
          col3Text: '45 Mins + Q&A',
        },
      },
      {
        type: 'callout',
        data: {
          title: 'Speaker: Sarah Jenkins',
          text: 'Head of Deliverability · NanoMailer. Ex-SendGrid Principal Reliability Engineer.',
          iconEmoji: '👩‍💼',
          bgColor: '#f8fafc',
          borderColor: '#7c3aed',
          titleColor: '#0f172a',
          textColor: '#64748b',
          borderRadius: 8,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'What you will learn:\n• Why traditional domain warming scripts trigger modern AI spam filters\n• How to configure DMARC with strict quarantine without breaking forwarding\n• Live audit of real campaign setups to find deliverability leaks',
          fontSize: 14,
          lineHeight: 1.65,
          color: '#475569',
          align: 'left',
          bgColor: '#ffffff',
          paddingY: 12,
        },
      },
      {
        type: 'button',
        data: {
          text: 'Reserve Your Free Seat →',
          url: 'https://app.nanomailer.com/events',
          bgColor: '#7c3aed',
          textColor: '#ffffff',
          fontSize: 15,
          borderRadius: 8,
          align: 'center',
          paddingY: 14,
          paddingX: 36,
          fullWidth: false,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Events Team',
          address: "Can't attend live? Register anyway and we'll send you the full recording and slides!",
          unsubscribeText: 'Manage event notifications: {{unsubscribe_link}}',
          copyright: '© 2026 NanoMailer. All rights reserved.',
          color: '#94a3b8',
          bgColor: '#f8fafc',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
  {
    id: 'newsletter-digest',
    name: 'Weekly Tech Digest Newsletter',
    tag: 'Newsletter',
    blocks: [
      {
        type: 'header',
        data: {
          brandName: 'NANOMAILER DIGEST',
          tagline: 'Issue #42 · October 2026',
          logoUrl: '',
          align: 'center',
          bgColor: '#ffffff',
          textColor: '#0f172a',
          taglineColor: '#64748b',
          paddingY: 22,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'Edge Computing Trends, Rust in Infrastructure & Email AI',
          level: 'h1',
          fontSize: 26,
          fontWeight: 'bold',
          lineHeight: 1.3,
          align: 'left',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 20,
          paddingBottom: 8,
        },
      },
      {
        type: 'image',
        data: {
          url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000&auto=format&fit=crop&q=80',
          alt: 'Server Racks Edge Architecture',
          link: 'https://app.nanomailer.com/blog',
          borderRadius: 8,
          width: '100%',
          align: 'center',
          caption: 'Inside our new Stockholm Edge Point of Presence (PoP)',
          paddingY: 12,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'Welcome to this week’s issue of the NanoMailer Engineering digest. In this edition, we dive into how WebAssembly edge workers are transforming latency profiles, and benchmark Rust vs Go in high-throughput network relays.',
          fontSize: 15,
          lineHeight: 1.6,
          color: '#475569',
          align: 'left',
          bgColor: '#ffffff',
          paddingY: 10,
        },
      },
      {
        type: 'three_column',
        data: {
          cardBgColor: '#f8fafc',
          cardBorderColor: '#e2e8f0',
          borderRadius: 8,
          titleColor: '#0f172a',
          textColor: '#64748b',
          col1Title: '🦀 Rust Edge Proxies',
          col1Text: '10x lower memory overhead for TLS termination.',
          col2Title: '⚡ WebAssembly PoPs',
          col2Text: 'Sub-millisecond cold starts across 45 edge regions.',
          col3Title: '🤖 AI Spam Filtering',
          col3Text: 'Detecting phishing attacks before delivery.',
        },
      },
      {
        type: 'quote',
        data: {
          quote: 'Deploying our workers at the edge lowered our P99 latencies from 120ms to 9ms globally.',
          author: 'David Chen',
          role: 'VP of Engineering, Veloce Labs',
          avatar: '',
          stars: 5,
          bgColor: '#f1f5f9',
          textColor: '#0f172a',
          align: 'left',
          borderRadius: 8,
        },
      },
      {
        type: 'button',
        data: {
          text: 'Read Full Digest on Engineering Blog →',
          url: 'https://app.nanomailer.com/blog',
          bgColor: '#0f172a',
          textColor: '#ffffff',
          fontSize: 14,
          borderRadius: 8,
          align: 'center',
          paddingY: 13,
          paddingX: 30,
          fullWidth: false,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Engineering Digest',
          address: 'Curated weekly by the NanoMailer Systems Architecture team.',
          unsubscribeText: 'Unsubscribe from weekly newsletter: {{unsubscribe_link}}',
          copyright: '© 2026 NanoMailer Inc. All rights reserved.',
          color: '#94a3b8',
          bgColor: '#f8fafc',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
  {
    id: 'corporate-letter',
    name: 'Executive Corporate Announcement',
    tag: 'Formal Letter',
    blocks: [
      {
        type: 'header',
        data: {
          brandName: 'NANOMAILER CLOUD INC.',
          tagline: '100 Montgomery Street, Suite 1200 · San Francisco, CA 94104',
          logoUrl: '',
          align: 'center',
          bgColor: '#ffffff',
          textColor: '#0f172a',
          taglineColor: '#64748b',
          paddingY: 26,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'Important Update Regarding Your NanoMailer Enterprise Services',
          level: 'h2',
          fontSize: 22,
          fontWeight: 'bold',
          lineHeight: 1.35,
          align: 'left',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 16,
          paddingBottom: 8,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'November 16, 2026\n\nDear {{first_name}},\n\nI am writing to personally share an important update regarding our core email delivery infrastructure and upcoming service enhancements.\n\nOver the past year, our engineering team has been building a second-generation multi-region network to provide sub-millisecond dispatch times and guaranteed zero-downtime failover for your enterprise workloads.',
          fontSize: 15,
          lineHeight: 1.7,
          color: '#334155',
          align: 'left',
          bgColor: '#ffffff',
          paddingY: 10,
        },
      },
      {
        type: 'callout',
        data: {
          title: 'Key Infrastructure Enhancements',
          text: '1. Multi-Region Active Failover: Messages automatically reroute if any regional data center experiences network degradation.\n2. Enhanced Post-Quantum Encryption: All SMTP transit connections now support TLS 1.3 with quantum-resistant cipher suites.\n3. Dedicated Compliance Logging: 365-day immutable audit trails for strict SOC2 and HIPAA compliance.',
          iconEmoji: '🛡️',
          bgColor: '#f8fafc',
          borderColor: '#0f172a',
          titleColor: '#0f172a',
          textColor: '#334155',
          borderRadius: 4,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'No action is required on your part. These upgrades will roll out transparently over the coming weekend during our standard maintenance window.\n\nWarm regards,\n\nAlex Morgan\nChief Executive Officer\nNanoMailer Cloud Inc.',
          fontSize: 15,
          lineHeight: 1.7,
          color: '#334155',
          align: 'left',
          bgColor: '#ffffff',
          paddingY: 10,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Legal & Compliance Notice',
          address: 'Confidentiality Note: This transmission is intended solely for the recipient named above.',
          unsubscribeText: 'Manage communication preferences: {{unsubscribe_link}}',
          copyright: '© 2026 NanoMailer Cloud Inc. All rights reserved.',
          color: '#94a3b8',
          bgColor: '#f8fafc',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
  {
    id: 'account-welcome',
    name: 'Account Welcome & Onboarding Guide',
    tag: 'Onboarding',
    blocks: [
      {
        type: 'header',
        data: {
          brandName: 'NANOMAILER',
          tagline: 'High-Performance Delivery Infrastructure',
          logoUrl: '',
          align: 'center',
          bgColor: '#ffffff',
          textColor: '#16a34a',
          taglineColor: '#64748b',
          paddingY: 24,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'Welcome to NanoMailer, {{first_name}}!',
          level: 'h1',
          fontSize: 26,
          fontWeight: 'bold',
          lineHeight: 1.25,
          align: 'center',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 18,
          paddingBottom: 8,
        },
      },
      {
        type: 'text',
        data: {
          content:
            'We’re thrilled to have you onboard! Here is your 3-step quickstart guide to sending your first email in under 5 minutes.',
          fontSize: 15,
          lineHeight: 1.6,
          color: '#475569',
          align: 'center',
          bgColor: '#ffffff',
          paddingY: 8,
        },
      },
      {
        type: 'three_column',
        data: {
          cardBgColor: '#f0fdf4',
          cardBorderColor: '#bbf7d0',
          borderRadius: 8,
          titleColor: '#15803d',
          textColor: '#166534',
          btnBgColor: '#16a34a',
          btnTextColor: '#ffffff',
          col1Title: '1. Verify Domain',
          col1Text: 'Publish your SPF and DKIM DNS records to authenticate your sender reputation.',
          col1BtnText: 'Verify Domain',
          col1Link: 'https://app.nanomailer.com/domains',
          col2Title: '2. API Credentials',
          col2Text: 'Generate production SMTP credentials or high-speed REST API tokens.',
          col2BtnText: 'Get API Key',
          col2Link: 'https://app.nanomailer.com/api-keys',
          col3Title: '3. Send First Email',
          col3Text: 'Use our Node.js, Python, or cURL code samples to send a test message.',
          col3BtnText: 'Send Test',
          col3Link: 'https://app.nanomailer.com/docs',
        },
      },
      {
        type: 'button',
        data: {
          text: 'Open Developer Documentation →',
          url: 'https://app.nanomailer.com/docs',
          bgColor: '#16a34a',
          textColor: '#ffffff',
          fontSize: 15,
          borderRadius: 8,
          align: 'center',
          paddingY: 14,
          paddingX: 32,
          fullWidth: false,
        },
      },
      {
        type: 'callout',
        data: {
          title: 'Need Any Assistance?',
          text: 'Our team of deliverability engineers is available 24/7. Just reply to this email or visit our help center.',
          iconEmoji: '💬',
          bgColor: '#f8fafc',
          borderColor: '#16a34a',
          titleColor: '#0f172a',
          textColor: '#475569',
          borderRadius: 8,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Customer Success Team',
          address: '100 Montgomery St, Suite 1200 · San Francisco, CA',
          unsubscribeText: 'Manage onboarding communications: {{unsubscribe_link}}',
          copyright: '© 2026 NanoMailer Cloud Inc. All rights reserved.',
          color: '#94a3b8',
          bgColor: '#f8fafc',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
  {
    id: 'invoice-receipt',
    name: 'Payment Receipt & Order Invoice',
    tag: 'Receipt',
    blocks: [
      {
        type: 'header',
        data: {
          brandName: 'NANOMAILER BILLING',
          tagline: 'Invoice #MM-INV-2026-9812 · PAID',
          logoUrl: '',
          align: 'center',
          bgColor: '#ffffff',
          textColor: '#0f172a',
          taglineColor: '#16a34a',
          paddingY: 24,
        },
      },
      {
        type: 'heading',
        data: {
          text: 'Thank you for your payment of $64.00',
          level: 'h1',
          fontSize: 24,
          fontWeight: 'bold',
          lineHeight: 1.3,
          align: 'center',
          color: '#0f172a',
          bgColor: '#ffffff',
          paddingTop: 16,
          paddingBottom: 6,
        },
      },
      {
        type: 'two_column',
        data: {
          cardBgColor: '#f8fafc',
          cardBorderColor: '#e2e8f0',
          borderRadius: 8,
          titleColor: '#0f172a',
          textColor: '#64748b',
          col1Title: 'Billed To',
          col1Text: '{{first_name}} ({{company}})\nBilling ID: #CUST-9821\nTerms: Due on receipt',
          col2Title: 'Payment Method',
          col2Text: 'Visa ending in 4242\nStatus: PAID IN FULL\nDate: November 16, 2026',
        },
      },
      {
        type: 'callout',
        data: {
          title: 'Itemized Charges',
          text: '• NanoMailer Growth Plan (Monthly): $49.00\n• Dedicated Clean IP Address Add-on: $15.00\n-----------------------------------\nSubtotal: $64.00 | Tax (0%): $0.00 | Total Paid: $64.00',
          iconEmoji: '🧾',
          bgColor: '#f8fafc',
          borderColor: '#10b981',
          titleColor: '#0f172a',
          textColor: '#334155',
          borderRadius: 8,
        },
      },
      {
        type: 'button',
        data: {
          text: 'Download PDF Invoice Receipt →',
          url: 'https://app.nanomailer.com/billing/invoices',
          bgColor: '#0f172a',
          textColor: '#ffffff',
          fontSize: 14,
          borderRadius: 8,
          align: 'center',
          paddingY: 13,
          paddingX: 30,
          fullWidth: false,
        },
      },
      {
        type: 'footer',
        data: {
          companyName: 'NanoMailer Billing & Financial Operations',
          address: 'Questions about this charge? Contact billing@nanomailer.com',
          unsubscribeText: 'Manage receipt preferences: {{unsubscribe_link}}',
          copyright: '© 2026 NanoMailer Cloud Inc. All rights reserved.',
          color: '#94a3b8',
          bgColor: '#f8fafc',
          align: 'center',
          borderTop: true,
        },
      },
    ],
  },
]

/**
 * Returns a clone of blocks for any given preset template so it loads in Visual Builder
 */
export function getBlocksForPreset(preset: { id: string; name: string; tag?: string; description?: string }): EmailBlock[] {
  const match = STARTER_LAYOUTS.find(
    (l) =>
      l.id === preset.id ||
      l.name.toLowerCase() === preset.name.toLowerCase() ||
      (preset.tag && l.tag.toLowerCase() === preset.tag.toLowerCase())
  )
  if (match) {
    return match.blocks.map((b) => ({
      ...b,
      id: `blk_${Math.random().toString(36).substring(2, 9)}`,
      data: JSON.parse(JSON.stringify(b.data)),
    }))
  }
  return STARTER_LAYOUTS[0].blocks.map((b) => ({
    ...b,
    id: `blk_${Math.random().toString(36).substring(2, 9)}`,
    data: JSON.parse(JSON.stringify(b.data)),
  }))
}

/**
 * Converts any raw or rich HTML email into visual EmailBlocks
 * so switching between Rich Text/HTML code editor and Visual Drag & Drop Builder preserves everything seamlessly!
 */
export function convertHtmlToEmailBlocks(html: string): EmailBlock[] {
  if (!html || !html.trim()) {
    return []
  }

  // 1. Check if HTML matches any preset in EMAIL_TEMPLATES or STARTER_LAYOUTS
  const foundPreset = EMAIL_TEMPLATES.find(
    (t) =>
      t.html.trim() === html.trim() ||
      html.includes(t.id) ||
      (t.name && html.includes(t.name)) ||
      (t.subject && html.includes(t.subject))
  )
  if (foundPreset) {
    return getBlocksForPreset(foundPreset)
  }

  // 2. In browser environment, parse DOM elements into visual blocks
  if (typeof window !== 'undefined') {
    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(html, 'text/html')
      const body = doc.body
      const newId = () => `blk_${Math.random().toString(36).substring(2, 9)}`
      const parsedBlocks: EmailBlock[] = []

      // Check for header or brand banner
      const brandLogo = body.querySelector('img[alt*="logo" i], img[src*="logo" i], header img')
      const brandH1 = body.querySelector('header h1, header h2, .email-header h2')
      if (brandLogo || brandH1) {
        parsedBlocks.push({
          id: newId(),
          type: 'header',
          data: {
            brandName: brandH1?.textContent?.trim() || 'NANOMAILER',
            tagline: body.querySelector('header p, .email-header p')?.textContent?.trim() || '',
            logoUrl: brandLogo?.getAttribute('src') || '',
            logoHeight: 44,
            align: 'center',
            bgColor: '#ffffff',
            textColor: '#0f172a',
            taglineColor: '#64748b',
            paddingY: 24,
          },
        })
      }

      // Collect primary elements
      const elements = Array.from(
        body.querySelectorAll('h1, h2, h3, h4, p, img, a.btn, a[style*="background"], hr, blockquote')
      )

      elements.forEach((el) => {
        if (el === brandLogo) return
        const tag = el.tagName.toLowerCase()

        if (['h1', 'h2', 'h3', 'h4'].includes(tag)) {
          const text = el.textContent?.trim()
          if (text) {
            parsedBlocks.push({
              id: newId(),
              type: 'heading',
              data: {
                text,
                level: tag,
                fontSize: tag === 'h1' ? 26 : tag === 'h2' ? 22 : 18,
                fontWeight: 'bold',
                lineHeight: 1.3,
                align: 'center',
                color: '#0f172a',
                bgColor: '#ffffff',
                paddingTop: 20,
                paddingBottom: 10,
              },
            })
          }
        } else if (tag === 'img') {
          const src = el.getAttribute('src')
          if (src) {
            const link = el.closest('a')?.getAttribute('href') || ''
            parsedBlocks.push({
              id: newId(),
              type: 'image',
              data: {
                url: src,
                alt: el.getAttribute('alt') || 'Email Image',
                link,
                borderRadius: 8,
                width: '100%',
                align: 'center',
                caption: '',
                paddingY: 14,
              },
            })
          }
        } else if (tag === 'p') {
          const text = el.textContent?.trim()
          if (!text) return

          // Unsubscribe / footer text check
          if (
            text.includes('unsubscribe') ||
            text.includes('All rights reserved') ||
            text.includes('©') ||
            text.includes('{{unsubscribe_link}}')
          ) {
            if (!parsedBlocks.some((b) => b.type === 'footer')) {
              parsedBlocks.push({
                id: newId(),
                type: 'footer',
                data: {
                  companyName: 'NanoMailer Inc.',
                  address: text.split('\n')[0] || '100 Tech Blvd, Suite 400',
                  unsubscribeText: 'Unsubscribe from these emails: {{unsubscribe_link}}',
                  copyright: '© 2026 NanoMailer. All rights reserved.',
                  color: '#94a3b8',
                  bgColor: '#f8fafc',
                  align: 'center',
                  borderTop: true,
                },
              })
            }
          } else {
            // Check if paragraph is just a button link
            const childA = el.querySelector('a')
            if (childA && childA.textContent?.trim() === text) {
              parsedBlocks.push({
                id: newId(),
                type: 'button',
                data: {
                  text: childA.textContent.trim(),
                  url: childA.getAttribute('href') || '#',
                  bgColor: '#1374f8',
                  textColor: '#ffffff',
                  fontSize: 15,
                  borderRadius: 8,
                  align: 'center',
                  paddingY: 12,
                  paddingX: 28,
                  fullWidth: false,
                },
              })
            } else {
              parsedBlocks.push({
                id: newId(),
                type: 'text',
                data: {
                  content: text,
                  fontSize: 15,
                  lineHeight: 1.6,
                  align: 'left',
                  color: '#475569',
                  bgColor: '#ffffff',
                  paddingY: 12,
                },
              })
            }
          }
        } else if (
          tag === 'a' &&
          (el.getAttribute('style')?.includes('background') ||
            el.classList.contains('button') ||
            el.classList.contains('btn'))
        ) {
          const btnText = el.textContent?.trim()
          if (btnText) {
            parsedBlocks.push({
              id: newId(),
              type: 'button',
              data: {
                text: btnText,
                url: el.getAttribute('href') || '#',
                bgColor: '#1374f8',
                textColor: '#ffffff',
                fontSize: 15,
                borderRadius: 8,
                align: 'center',
                paddingY: 12,
                paddingX: 28,
                fullWidth: false,
              },
            })
          }
        } else if (tag === 'hr') {
          parsedBlocks.push({
            id: newId(),
            type: 'divider',
            data: {
              color: '#e2e8f0',
              thickness: 1,
              style: 'solid',
              width: '100%',
              spacing: 24,
            },
          })
        } else if (tag === 'blockquote') {
          parsedBlocks.push({
            id: newId(),
            type: 'quote',
            data: {
              quote: el.textContent?.trim() || '',
              author: 'Customer',
              role: 'Product Leader',
              avatar: '',
              stars: 5,
              bgColor: '#f8fafc',
              textColor: '#0f172a',
              align: 'left',
              borderRadius: 8,
            },
          })
        }
      })

      if (parsedBlocks.length > 0) {
        return parsedBlocks
      }

      // If no discrete blocks detected, package as HTML embed block
      return [
        {
          id: newId(),
          type: 'html',
          data: {
            code: html,
            bgColor: '#ffffff',
            padding: 16,
          },
        },
      ]
    } catch {
      // Fall through to starter layout
    }
  }

  return []
}

/**
 * Compiles array of EmailBlocks into clean, standard responsive HTML email string
 */
export function compileBlocksToHtml(blocks: EmailBlock[]): string {
  const renderedBlocks = blocks
    .map((block) => {
      const d = block.data
      switch (block.type) {
        case 'header':
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: ${d.paddingY || 24}px 28px; background-color: ${
            d.bgColor || '#ffffff'
          }; border-bottom: 1px solid #f1f5f9;">
                ${
                  d.logoUrl
                    ? `<img src="${d.logoUrl}" alt="${
                        d.brandName || ''
                      }" style="max-height: ${d.logoHeight || 44}px; max-width: 220px; height: auto; display: inline-block; margin-bottom: 8px;" /><br/>`
                    : `<table border="0" cellspacing="0" cellpadding="0" style="margin: ${
                        d.align === 'left' ? '0' : d.align === 'right' ? '0 0 0 auto' : '0 auto'
                      };">
                        <tr>
                          <td style="background: linear-gradient(135deg,#1374f8,#075ce0); padding: 8px 18px; border-radius: 10px; font-size: 18px; font-weight: 800; letter-spacing: 1px; color: #ffffff; text-align: center;">
                            ${d.brandName || 'NANOMAILER'}
                          </td>
                        </tr>
                      </table>`
                }
                ${
                  d.tagline
                    ? `<div style="margin-top: 6px;">
                        <span style="display: inline-block; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: ${
                          d.taglineColor || '#4338ca'
                        }; background-color: #eef2ff; padding: 3px 10px; border-radius: 20px;">
                          ${d.tagline}
                        </span>
                      </div>`
                    : ''
                }
              </td>
            </tr>`

        case 'heading': {
          const Tag = (['h1', 'h2', 'h3', 'h4'].includes(d.level) ? d.level : 'h1') as string
          const weight = d.fontWeight === 'normal' ? 400 : d.fontWeight === 'medium' ? 500 : 750
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: ${d.paddingTop ?? 20}px 28px ${
            d.paddingBottom ?? 10
          }px; background-color: ${d.bgColor || '#ffffff'};">
                <${Tag} style="margin: 0; font-size: ${d.fontSize || 24}px; font-weight: ${weight}; color: ${
            d.color || '#0f172a'
          }; line-height: ${d.lineHeight || 1.3};">
                  ${d.text}
                </${Tag}>
              </td>
            </tr>`
        }

        case 'text':
          return `
            <tr>
              <td align="${d.align || 'left'}" style="padding: ${d.paddingY || 12}px 28px; background-color: ${
            d.bgColor || '#ffffff'
          };">
                <p style="margin: 0; font-size: ${d.fontSize || 15}px; line-height: ${
            d.lineHeight || 1.6
          }; color: ${d.color || '#475569'}; white-space: pre-line; text-align: ${d.align || 'left'};">
                  ${d.content}
                </p>
              </td>
            </tr>`

        case 'button':
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: ${d.paddingY || 14}px 28px 20px;">
                <table border="0" cellspacing="0" cellpadding="0" ${
                  d.fullWidth ? 'width="100%"' : ''
                } style="${d.fullWidth ? 'width: 100%;' : ''}">
                  <tr>
                    <td align="center" style="border-radius: ${d.borderRadius || 8}px; background-color: ${
            d.bgColor || '#1374f8'
          };">
                      <a href="${
                        d.url || '#'
                      }" target="_blank" style="display: ${
            d.fullWidth ? 'block' : 'inline-block'
          }; padding: ${d.paddingY || 12}px ${d.paddingX || 28}px; font-size: ${
            d.fontSize || 15
          }px; font-weight: 600; color: ${
            d.textColor || '#ffffff'
          }; text-decoration: none; border-radius: ${
            d.borderRadius || 8
          }px; font-family: sans-serif; text-align: center;">
                        ${d.text || 'Click Here'}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`

        case 'image':
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: ${d.paddingY || 14}px 28px;">
                ${d.link ? `<a href="${d.link}" target="_blank">` : ''}
                <img src="${d.url}" alt="${
            d.alt || ''
          }" style="display: block; max-width: 100%; width: ${
            d.width || '100%'
          }; height: auto; border-radius: ${
            d.borderRadius || 8
          }px; border: 0; margin: ${
            d.align === 'center' ? '0 auto' : d.align === 'right' ? '0 0 0 auto' : '0 auto 0 0'
          };" />
                ${d.link ? `</a>` : ''}
                ${
                  d.caption
                    ? `<p style="margin: 6px 0 0; font-size: 12px; color: #64748b; text-align: ${
                        d.align || 'center'
                      };">${d.caption}</p>`
                    : ''
                }
              </td>
            </tr>`

        case 'two_column':
          return `
            <tr>
              <td style="padding: 16px 28px;">
                <table width="100%" border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td width="48%" valign="top" style="background-color: ${
                      d.cardBgColor || '#f8fafc'
                    }; border-radius: ${d.borderRadius || 8}px; border: 1px solid ${
            d.cardBorderColor || '#e2e8f0'
          }; padding: 16px;">
                      ${
                        d.col1Img
                          ? `<img src="${d.col1Img}" alt="${
                              d.col1Title || ''
                            }" style="width: 100%; height: 120px; object-fit: cover; border-radius: 6px; margin-bottom: 10px; display: block;" />`
                          : ''
                      }
                      <h4 style="margin: 0 0 6px; font-size: 15px; font-weight: 700; color: ${
                        d.titleColor || '#0f172a'
                      };">${d.col1Title || ''}</h4>
                      <p style="margin: 0 0 10px; font-size: 13px; line-height: 1.5; color: ${
                        d.textColor || '#64748b'
                      }; white-space: pre-line;">${d.col1Text || ''}</p>
                      ${
                        d.col1BtnText
                          ? `<a href="${
                              d.col1Link || '#'
                            }" target="_blank" style="display: inline-block; padding: 7px 14px; font-size: 12px; font-weight: 600; color: ${
                              d.btnTextColor || '#ffffff'
                            }; background-color: ${
                              d.btnBgColor || '#1374f8'
                            }; border-radius: 6px; text-decoration: none;">${d.col1BtnText}</a>`
                          : ''
                      }
                    </td>
                    <td width="4%"></td>
                    <td width="48%" valign="top" style="background-color: ${
                      d.cardBgColor || '#f8fafc'
                    }; border-radius: ${d.borderRadius || 8}px; border: 1px solid ${
            d.cardBorderColor || '#e2e8f0'
          }; padding: 16px;">
                      ${
                        d.col2Img
                          ? `<img src="${d.col2Img}" alt="${
                              d.col2Title || ''
                            }" style="width: 100%; height: 120px; object-fit: cover; border-radius: 6px; margin-bottom: 10px; display: block;" />`
                          : ''
                      }
                      <h4 style="margin: 0 0 6px; font-size: 15px; font-weight: 700; color: ${
                        d.titleColor || '#0f172a'
                      };">${d.col2Title || ''}</h4>
                      <p style="margin: 0 0 10px; font-size: 13px; line-height: 1.5; color: ${
                        d.textColor || '#64748b'
                      }; white-space: pre-line;">${d.col2Text || ''}</p>
                      ${
                        d.col2BtnText
                          ? `<a href="${
                              d.col2Link || '#'
                            }" target="_blank" style="display: inline-block; padding: 7px 14px; font-size: 12px; font-weight: 600; color: ${
                              d.btnTextColor || '#ffffff'
                            }; background-color: ${
                              d.btnBgColor || '#1374f8'
                            }; border-radius: 6px; text-decoration: none;">${d.col2BtnText}</a>`
                          : ''
                      }
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`

        case 'three_column':
          return `
            <tr>
              <td style="padding: 16px 28px;">
                <table width="100%" border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td width="30%" valign="top" style="background-color: ${
                      d.cardBgColor || '#f8fafc'
                    }; border-radius: ${d.borderRadius || 8}px; border: 1px solid ${
            d.cardBorderColor || '#e2e8f0'
          }; padding: 12px; text-align: center;">
                      ${
                        d.col1Img
                          ? `<img src="${d.col1Img}" alt="${
                              d.col1Title || ''
                            }" style="width: 100%; height: 85px; object-fit: cover; border-radius: 6px; margin-bottom: 8px; display: block;" />`
                          : ''
                      }
                      <h4 style="margin: 0 0 4px; font-size: 13.5px; font-weight: 700; color: ${
                        d.titleColor || '#0f172a'
                      };">${d.col1Title || ''}</h4>
                      <p style="margin: 0 0 8px; font-size: 11.5px; line-height: 1.45; color: ${
                        d.textColor || '#64748b'
                      }; white-space: pre-line;">${d.col1Text || ''}</p>
                      ${
                        d.col1BtnText
                          ? `<a href="${
                              d.col1Link || '#'
                            }" target="_blank" style="display: inline-block; padding: 5px 10px; font-size: 11px; font-weight: 600; color: #ffffff; background-color: #1374f8; border-radius: 4px; text-decoration: none;">${d.col1BtnText}</a>`
                          : ''
                      }
                    </td>
                    <td width="5%"></td>
                    <td width="30%" valign="top" style="background-color: ${
                      d.cardBgColor || '#f8fafc'
                    }; border-radius: ${d.borderRadius || 8}px; border: 1px solid ${
            d.cardBorderColor || '#e2e8f0'
          }; padding: 12px; text-align: center;">
                      ${
                        d.col2Img
                          ? `<img src="${d.col2Img}" alt="${
                              d.col2Title || ''
                            }" style="width: 100%; height: 85px; object-fit: cover; border-radius: 6px; margin-bottom: 8px; display: block;" />`
                          : ''
                      }
                      <h4 style="margin: 0 0 4px; font-size: 13.5px; font-weight: 700; color: ${
                        d.titleColor || '#0f172a'
                      };">${d.col2Title || ''}</h4>
                      <p style="margin: 0 0 8px; font-size: 11.5px; line-height: 1.45; color: ${
                        d.textColor || '#64748b'
                      }; white-space: pre-line;">${d.col2Text || ''}</p>
                      ${
                        d.col2BtnText
                          ? `<a href="${
                              d.col2Link || '#'
                            }" target="_blank" style="display: inline-block; padding: 5px 10px; font-size: 11px; font-weight: 600; color: #ffffff; background-color: #1374f8; border-radius: 4px; text-decoration: none;">${d.col2BtnText}</a>`
                          : ''
                      }
                    </td>
                    <td width="5%"></td>
                    <td width="30%" valign="top" style="background-color: ${
                      d.cardBgColor || '#f8fafc'
                    }; border-radius: ${d.borderRadius || 8}px; border: 1px solid ${
            d.cardBorderColor || '#e2e8f0'
          }; padding: 12px; text-align: center;">
                      ${
                        d.col3Img
                          ? `<img src="${d.col3Img}" alt="${
                              d.col3Title || ''
                            }" style="width: 100%; height: 85px; object-fit: cover; border-radius: 6px; margin-bottom: 8px; display: block;" />`
                          : ''
                      }
                      <h4 style="margin: 0 0 4px; font-size: 13.5px; font-weight: 700; color: ${
                        d.titleColor || '#0f172a'
                      };">${d.col3Title || ''}</h4>
                      <p style="margin: 0 0 8px; font-size: 11.5px; line-height: 1.45; color: ${
                        d.textColor || '#64748b'
                      }; white-space: pre-line;">${d.col3Text || ''}</p>
                      ${
                        d.col3BtnText
                          ? `<a href="${
                              d.col3Link || '#'
                            }" target="_blank" style="display: inline-block; padding: 5px 10px; font-size: 11px; font-weight: 600; color: #ffffff; background-color: #1374f8; border-radius: 4px; text-decoration: none;">${d.col3BtnText}</a>`
                          : ''
                      }
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`

        case 'callout':
          return `
            <tr>
              <td style="padding: 14px 28px;">
                <table width="100%" border="0" cellspacing="0" cellpadding="16" style="background-color: ${
                  d.bgColor || '#eff6ff'
                }; ${
            d.borderColor ? `border-left: 4px solid ${d.borderColor};` : ''
          } border-radius: ${d.borderRadius || 6}px;">
                  <tr>
                    <td>
                      ${
                        d.title
                          ? `<h4 style="margin: 0 0 6px; font-size: 14px; font-weight: 650; color: ${
                              d.titleColor || '#0f172a'
                            };">
                              ${d.iconEmoji ? `${d.iconEmoji} ` : ''}${d.title}
                            </h4>`
                          : ''
                      }
                      <p style="margin: 0; font-size: 13.5px; line-height: 1.6; color: ${
                        d.textColor || '#334155'
                      }; white-space: pre-line;">
                        ${d.text || ''}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`

        case 'quote': {
          const stars = '★'.repeat(Number(d.stars) || 5)
          return `
            <tr>
              <td style="padding: 16px 28px;">
                <table width="100%" border="0" cellspacing="0" cellpadding="18" style="background-color: ${
                  d.bgColor || '#f8fafc'
                }; border-radius: ${d.borderRadius || 8}px; border: 1px solid #e2e8f0;">
                  <tr>
                    <td align="${d.align || 'left'}">
                      <div style="color: #f59e0b; font-size: 15px; margin-bottom: 8px;">${stars}</div>
                      <p style="margin: 0 0 12px; font-size: 14.5px; font-style: italic; line-height: 1.6; color: ${
                        d.textColor || '#0f172a'
                      };">${d.quote || ''}</p>
                      <table border="0" cellspacing="0" cellpadding="0" style="${
                        d.align === 'center' ? 'margin: 0 auto;' : ''
                      }">
                        <tr>
                          ${
                            d.avatar
                              ? `<td style="padding-right: 10px;"><img src="${d.avatar}" alt="${
                                  d.author || ''
                                }" style="width: 38px; height: 38px; border-radius: 50%; object-fit: cover; display: block;" /></td>`
                              : ''
                          }
                          <td>
                            <strong style="display: block; font-size: 13px; color: #0f172a;">${
                              d.author || ''
                            }</strong>
                            <span style="font-size: 11.5px; color: #64748b;">${d.role || ''}</span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`
        }

        case 'video':
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: 16px 28px;">
                <a href="${
                  d.videoUrl || '#'
                }" target="_blank" style="display: inline-block; position: relative; text-decoration: none; max-width: 100%;">
                  <img src="${d.thumbnailUrl}" alt="${
            d.title || 'Video'
          }" style="width: 100%; max-width: 544px; height: auto; border-radius: 8px; display: block;" />
                  ${
                    d.showPlayButton !== false
                      ? `<div style="margin-top: 8px; text-align: center;"><span style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 700;">▶ Watch Video ${
                          d.duration ? `(${d.duration})` : ''
                        }</span></div>`
                      : ''
                  }
                </a>
                ${
                  d.title
                    ? `<h4 style="margin: 10px 0 0; font-size: 14px; font-weight: 650; color: #0f172a; text-align: ${
                        d.align || 'center'
                      };">${d.title}</h4>`
                    : ''
                }
              </td>
            </tr>`

        case 'divider':
          return `
            <tr>
              <td align="center" style="padding: ${d.spacing || 20}px 28px;">
                <hr style="border: 0; border-top: ${d.thickness || 1}px ${
            d.style || 'solid'
          } ${d.color || '#e2e8f0'}; width: ${d.width || '100%'}; margin: 0 auto;" />
              </td>
            </tr>`

        case 'spacer':
          return `
            <tr>
              <td height="${d.height || 24}" style="line-height: ${
            d.height || 24
          }px; font-size: 0; background-color: ${d.bgColor || 'transparent'};">&nbsp;</td>
            </tr>`

        case 'social': {
          const color = d.linkColor || '#1374f8'
          const links = [
            d.twitter &&
              `<a href="${d.twitter}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">X (Twitter)</a>`,
            d.linkedin &&
              `<a href="${d.linkedin}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">LinkedIn</a>`,
            d.github &&
              `<a href="${d.github}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">GitHub</a>`,
            d.facebook &&
              `<a href="${d.facebook}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">Facebook</a>`,
            d.instagram &&
              `<a href="${d.instagram}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">Instagram</a>`,
            d.youtube &&
              `<a href="${d.youtube}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">YouTube</a>`,
            d.website &&
              `<a href="${d.website}" target="_blank" style="color: ${color}; text-decoration: none; font-weight: 600; font-size: 13px; margin: 0 8px;">Website</a>`,
          ].filter(Boolean)
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: 16px 28px;">
                ${links.join(' &middot; ')}
              </td>
            </tr>`
        }

        case 'footer':
          return `
            <tr>
              <td align="${d.align || 'center'}" style="padding: 24px 28px; background-color: ${
            d.bgColor || '#f8fafc'
          }; ${d.borderTop !== false ? 'border-top: 1px solid #f1f5f9;' : ''}">
                <p style="margin: 0 0 6px; font-size: 12.5px; font-weight: 600; color: #475569;">${
                  d.companyName || 'NanoMailer Inc.'
                }</p>
                <p style="margin: 0 0 10px; font-size: 11.5px; color: ${
                  d.color || '#94a3b8'
                }; line-height: 1.4;">
                  ${d.address || ''}
                </p>
                <p style="margin: 0 0 6px; font-size: 11.5px; color: ${
                  d.color || '#94a3b8'
                };">
                  ${d.unsubscribeText || '{{unsubscribe_link}}'}
                </p>
                <p style="margin: 0; font-size: 11px; color: #cbd5e1;">${
                  d.copyright || ''
                }</p>
              </td>
            </tr>`

        case 'html':
          return `
            <tr>
              <td style="padding: ${d.padding ?? 16}px 28px; background-color: ${
            d.bgColor || '#ffffff'
          };">
                ${d.code || ''}
              </td>
            </tr>`

        default:
          return ''
      }
    })
    .join('\n')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Template</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 32px 12px;">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 16px rgba(15,23,42,0.04);">
          ${renderedBlocks}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
