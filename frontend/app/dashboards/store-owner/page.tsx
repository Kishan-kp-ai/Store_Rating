'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/context'
import { StoreOwnerDashboard } from '@/components/store-owner-dashboard'

export default function StoreOwnerDashboardPage() {
  const router = useRouter()
  const { user, isLoading, isAuthenticated } = useAuth()

  useEffect(() => {
    if (isLoading) return

    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    if (user?.role !== 'store_owner') {
      router.push('/dashboards')
    }
  }, [user, isLoading, isAuthenticated, router])

  if (isLoading || !isAuthenticated || user?.role !== 'store_owner') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return <StoreOwnerDashboard />
}
