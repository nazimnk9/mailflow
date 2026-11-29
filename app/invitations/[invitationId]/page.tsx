import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { InvitationAcceptPage } from '@/components/invitation-accept-page'

export const metadata: Metadata = {
  title: 'Workspace Invitation | MetroVPS',
  description: 'Accept your invitation to join a MetroVPS workspace.',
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
    cookieStore.has('metromail_access_token') ||
    cookieStore.has('metromail_refresh_token') ||
    cookieStore.get('metromail_session')?.value === 'authenticated'

  return (
    <InvitationAcceptPage
      invitationId={invitationId}
      initialAuthenticated={isAuthenticated}
    />
  )
}
