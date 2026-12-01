import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { AuthScreen } from '@/components/auth-screen'
import { DashboardApp } from '@/components/dashboard-app'
import { MarketingSite } from '@/components/marketing-site'
import { MarketingStructuredData } from '@/components/marketing-structured-data'

const publicPages = new Set(['features', 'email-marketing', 'transactional-email', 'email-api', 'smtp-service', 'automation', 'campaigns', 'analytics', 'email-deliverability', 'email-templates', 'integrations', 'pricing', 'documentation', 'about-us', 'contact-us', 'faq', 'privacy-policy', 'terms-conditions'])
const authPages = new Set(['login', 'signup', 'forgot-password', 'reset-password', 'verify-email', 'two-factor', 'invite'])
const pageTitles: Record<string, string> = {
  features: 'Features', 'email-marketing': 'Email Marketing', 'transactional-email': 'Transactional Email', 'email-api': 'Email API', 'smtp-service': 'SMTP Service', automation: 'Email Automation', campaigns: 'Email Campaigns', analytics: 'Email Analytics', 'email-deliverability': 'Email Deliverability', 'email-templates': 'Email Templates', integrations: 'Integrations', pricing: 'Pricing', documentation: 'Documentation', 'about-us': 'About NanoMailer', 'contact-us': 'Contact NanoMailer', faq: 'Frequently Asked Questions', 'privacy-policy': 'Privacy Policy', 'terms-conditions': 'Terms & Conditions', login: 'Log in', signup: 'Create your account', 'forgot-password': 'Reset your password', 'reset-password': 'Choose a new password', 'verify-email': 'Verify your email', 'two-factor': 'Two-factor authentication', invite: 'Accept invitation',
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata({ params }: { params: Promise<{ segments: string[] }> }): Promise<Metadata> {
  const { segments } = await params
  const slug = segments.join('/')
  const root = segments[0]
  const title = pageTitles[root] ?? segments.at(-1)?.replace(/-/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase()) ?? 'NanoMailer'
  const isPrivate = root === 'app' || root === 'dashboard' || authPages.has(root)
  const description = isPrivate ? 'NanoMailer workspace for campaigns, contacts, automation, and reliable email infrastructure.' : `Explore ${title.toLowerCase()} with NanoMailer, the unified email marketing and developer email platform.`
  return { title: `${title} | NanoMailer`, description, robots: isPrivate ? { index: false, follow: false } : { index: true, follow: true }, alternates: { canonical: `/${slug}` }, openGraph: { title: `${title} | NanoMailer`, description, type: 'website' }, twitter: { card: 'summary_large_image', title: `${title} | NanoMailer`, description } }
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ session_expired?: string }>
}) {
  const { segments } = await params
  const resolvedSearchParams = await searchParams
  const [root, ...rest] = segments

  const cookieStore = await cookies()
  const isAuthenticated =
    cookieStore.has('metromail_access_token') ||
    cookieStore.has('metromail_refresh_token') ||
    cookieStore.get('metromail_session')?.value === 'authenticated'
  const isSessionExpired = resolvedSearchParams?.session_expired === 'true'

  // If already logged in, redirect /login and /signup to dashboard (unless session just expired)
  if (authPages.has(root) && rest.length === 0) {
    if (isAuthenticated && !isSessionExpired && (root === 'login' || root === 'signup')) {
      redirect('/app/overview')
    }
    return <AuthScreen page={root} />
  }

  // If not logged in, protect customer panel routes (/app/*, /dashboard/*) and redirect to /login
  if (root === 'app' || root === 'dashboard') {
    if (!isAuthenticated) {
      redirect('/login')
    }
    return <DashboardApp route={rest.join('/') || 'overview'} />
  }

  if (publicPages.has(root) && rest.length === 0) return <>
    <MarketingStructuredData />
    <MarketingSite page={root} />
  </>
  notFound()
}
