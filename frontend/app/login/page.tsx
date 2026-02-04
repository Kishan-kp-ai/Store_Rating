import { LoginPage } from '@/components/login-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In - Store Rating',
  description: 'Sign in to your Store Rating account to access your dashboard and reviews.',
}

export default function Page() {
  return <LoginPage />
}
