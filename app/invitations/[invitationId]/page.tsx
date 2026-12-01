import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { InvitationAcceptPage } from '@/components/invitation-accept-page'

export const metadata: Metadata = {
  title: 'Workspace Invitation | NanoMailer',
  description: 'Accept your invitation to join a NanoMailer workspace.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ invitationId: string }>
}) {
  const { invitationId } = await params
  const cookieStore = await cookies()
  const isAuthenticated =
    cookieStore.has('nanomailer_access_token') ||
    cookieStore.has('nanomailer_refresh_token') ||
    cookieStore.get('nanomailer_session')?.value === 'authenticated'

  return (
    <InvitationAcceptPage
      invitationId={invitationId}
      initialAuthenticated={isAuthenticated}
    />
  )
}
