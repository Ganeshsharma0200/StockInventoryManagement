import { auth } from '@clerk/nextjs/server'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const user = await currentUser()
  const name = user?.firstName || user?.username || 'User'
  const initials = name.substring(0, 2).toUpperCase()

  return <DashboardClient userName={name} userInitials={initials} />
}
