'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, Loader2, Check, X } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/lib/context'
import { ApiError } from '@/lib/api'

export function SignupPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const validateName = (value: string) => value.length >= 20 && value.length <= 60
  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  const validateAddress = (value: string) => value.length > 0 && value.length <= 400
  const validatePassword = (value: string) => {
    const hasLength = value.length >= 8 && value.length <= 16
    const hasUppercase = /[A-Z]/.test(value)
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
    return hasLength && hasUppercase && hasSpecialChar
  }

  const getPasswordRequirements = (password: string) => ({
    length: password.length >= 8 && password.length <= 16,
    uppercase: /[A-Z]/.test(password),
    specialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!formData.name.trim()) {
      setError('Full name is required')
      return
    }
    if (!validateName(formData.name)) {
      setError('Full name must be between 20 and 60 characters')
      return
    }
    if (!formData.email.trim()) {
      setError('Email is required')
      return
    }
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address')
      return
    }
    if (!formData.address.trim()) {
      setError('Address is required')
      return
    }
    if (!validateAddress(formData.address)) {
      setError('Address must not exceed 400 characters')
      return
    }
    if (!formData.password) {
      setError('Password is required')
      return
    }
    if (!validatePassword(formData.password)) {
      setError('Password must meet all requirements')
      return
    }

    setIsLoading(true)
    try {
      await register(formData)
      setSuccess(true)
      setTimeout(() => {
        router.push('/dashboards')
      }, 1500)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('An error occurred. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const nameValid = !touched.name || validateName(formData.name)
  const emailValid = !touched.email || validateEmail(formData.email)
  const addressValid = !touched.address || validateAddress(formData.address)
  const passwordValid = !touched.password || validatePassword(formData.password)
  const passwordReqs = getPasswordRequirements(formData.password)

  const hasErrors = (touched.name && !nameValid) || (touched.email && !emailValid) || (touched.address && !addressValid) || (touched.password && !passwordValid)

  const PasswordRequirement = ({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-2 text-xs">
      {met ? (
        <Check className="w-4 h-4 text-green-600" />
      ) : (
        <X className="w-4 h-4 text-muted-foreground" />
      )}
      <span className={met ? 'text-green-600 font-medium' : 'text-muted-foreground'}>
        {label}
      </span>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
      <div className="w-full max-w-md">
        <Card className="border-0 shadow-lg">
          <CardHeader className="space-y-2 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-xl">★</span>
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Create Your Account</CardTitle>
            <CardDescription>Join Store Rating and start sharing your reviews</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {success && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-green-900 dark:text-green-100">
                      Account created successfully!
                    </p>
                    <p className="text-xs text-green-700 dark:text-green-200">
                      Redirecting to dashboard...
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="John Alexander Smith"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={() => handleBlur('name')}
                  className={`transition-colors ${touched.name && !nameValid ? 'border-destructive bg-destructive/5' : ''}`}
                  disabled={isLoading}
                  maxLength={60}
                />
                {touched.name && (
                  <div className="flex justify-between items-center">
                    <span className={`text-xs ${nameValid ? 'text-green-600' : 'text-destructive'}`}>
                      {nameValid ? '✓ Valid' : '20-60 characters required'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formData.name.length}/60
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={() => handleBlur('email')}
                  className={`transition-colors ${touched.email && !emailValid ? 'border-destructive bg-destructive/5' : ''}`}
                  disabled={isLoading}
                  autoComplete="email"
                />
                {touched.email && !emailValid && (
                  <p className="text-xs text-destructive">Please enter a valid email address</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-sm font-medium">
                  Address
                </Label>
                <Input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="123 Main Street, City, State"
                  value={formData.address}
                  onChange={handleChange}
                  onBlur={() => handleBlur('address')}
                  className={`transition-colors ${touched.address && !addressValid ? 'border-destructive bg-destructive/5' : ''}`}
                  disabled={isLoading}
                  maxLength={400}
                />
                {touched.address && (
                  <div className="flex justify-between items-center">
                    <span className={`text-xs ${addressValid ? 'text-green-600' : 'text-destructive'}`}>
                      {addressValid ? '✓ Valid' : 'Required, max 400 characters'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formData.address.length}/400
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={() => handleBlur('password')}
                  className={`transition-colors ${touched.password && !passwordValid ? 'border-destructive bg-destructive/5' : ''}`}
                  disabled={isLoading}
                  autoComplete="new-password"
                />

                {touched.password && formData.password && (
                  <div className="space-y-2 mt-3 p-3 rounded-lg bg-muted/50">
                    <p className="text-xs font-medium text-foreground">Password requirements:</p>
                    <PasswordRequirement met={passwordReqs.length} label="8-16 characters" />
                    <PasswordRequirement met={passwordReqs.uppercase} label="At least 1 uppercase letter" />
                    <PasswordRequirement met={passwordReqs.specialChar} label="At least 1 special character" />
                  </div>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-blue-600 hover:shadow-lg hover:shadow-primary/25 transition-all mt-6"
                disabled={isLoading || hasErrors || !formData.name || !formData.email || !formData.address || !formData.password}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/login" className="text-primary font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            🔒 Your data is secure and encrypted
          </p>
        </div>
      </div>
    </div>
  )
}
