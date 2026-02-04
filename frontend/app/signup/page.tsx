import { SignupPage } from '@/components/signup-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Create Account - Store Rating',
  description: 'Sign up for a Store Rating account to start sharing store reviews and ratings.',
}

export default function Page() {
  return <SignupPage />
}
