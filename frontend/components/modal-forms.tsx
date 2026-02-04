'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AlertCircle, Loader2, Check, X } from 'lucide-react'
import { useAuth } from '@/lib/context'
import { usersApi, storesApi, authApi, User, ApiError } from '@/lib/api'

interface AddUserModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddUserModal({ open, onClose, onSuccess }: AddUserModalProps) {
  const { token } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    role: 'user' as 'admin' | 'user' | 'store_owner',
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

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
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return

    setError('')
    setIsLoading(true)

    try {
      await usersApi.create(formData, token)
      setFormData({ name: '', email: '', address: '', password: '', role: 'user' })
      setTouched({})
      onSuccess()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to create user')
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

  const PasswordRequirement = ({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-2 text-xs">
      {met ? <Check className="w-3 h-3 text-green-600" /> : <X className="w-3 h-3 text-muted-foreground" />}
      <span className={met ? 'text-green-600' : 'text-muted-foreground'}>{label}</span>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>Create a new user account</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={() => handleBlur('name')}
              className={touched.name && !nameValid ? 'border-destructive' : ''}
              maxLength={60}
            />
            {touched.name && (
              <div className="flex justify-between text-xs">
                <span className={nameValid ? 'text-green-600' : 'text-destructive'}>
                  {nameValid ? '✓ Valid' : '20-60 characters required'}
                </span>
                <span className="text-muted-foreground">{formData.name.length}/60</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={() => handleBlur('email')}
              className={touched.email && !emailValid ? 'border-destructive' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              onBlur={() => handleBlur('address')}
              className={touched.address && !addressValid ? 'border-destructive' : ''}
              maxLength={400}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={() => handleBlur('password')}
              className={touched.password && !passwordValid ? 'border-destructive' : ''}
            />
            {touched.password && formData.password && (
              <div className="space-y-1 p-2 rounded bg-muted/50">
                <PasswordRequirement met={passwordReqs.length} label="8-16 characters" />
                <PasswordRequirement met={passwordReqs.uppercase} label="1 uppercase letter" />
                <PasswordRequirement met={passwordReqs.specialChar} label="1 special character" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value: 'admin' | 'user' | 'store_owner') =>
                setFormData((prev) => ({ ...prev, role: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Normal User</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="store_owner">Store Owner</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create User'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface AddStoreModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  users: User[]
}

export function AddStoreModal({ open, onClose, onSuccess, users }: AddStoreModalProps) {
  const { token } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const validateName = (value: string) => value.length >= 20 && value.length <= 60
  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  const validateAddress = (value: string) => value.length > 0 && value.length <= 400

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return

    setError('')
    setIsLoading(true)

    try {
      await storesApi.create(formData, token)
      setFormData({ name: '', email: '', address: '', ownerId: '' })
      setTouched({})
      onSuccess()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to create store')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const nameValid = !touched.name || validateName(formData.name)
  const emailValid = !touched.email || validateEmail(formData.email)
  const addressValid = !touched.address || validateAddress(formData.address)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Store</DialogTitle>
          <DialogDescription>Register a new store on the platform</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="store-name">Store Name</Label>
            <Input
              id="store-name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={() => handleBlur('name')}
              className={touched.name && !nameValid ? 'border-destructive' : ''}
              maxLength={60}
            />
            {touched.name && (
              <div className="flex justify-between text-xs">
                <span className={nameValid ? 'text-green-600' : 'text-destructive'}>
                  {nameValid ? '✓ Valid' : '20-60 characters required'}
                </span>
                <span className="text-muted-foreground">{formData.name.length}/60</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="store-email">Store Email</Label>
            <Input
              id="store-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={() => handleBlur('email')}
              className={touched.email && !emailValid ? 'border-destructive' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="store-address">Address</Label>
            <Input
              id="store-address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              onBlur={() => handleBlur('address')}
              className={touched.address && !addressValid ? 'border-destructive' : ''}
              maxLength={400}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="owner">Store Owner</Label>
            <Select
              value={formData.ownerId}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, ownerId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an owner" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !formData.ownerId} className="flex-1">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Store'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface ChangePasswordModalProps {
  open: boolean
  onClose: () => void
}

export function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
  const { token } = useAuth()
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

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
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
    setSuccess(false)
  }

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return

    setError('')
    setIsLoading(true)

    try {
      await authApi.updatePassword(formData, token)
      setSuccess(true)
      setFormData({ currentPassword: '', newPassword: '' })
      setTouched({})
      setTimeout(() => {
        onClose()
        setSuccess(false)
      }, 1500)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to update password')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const passwordValid = !touched.newPassword || validatePassword(formData.newPassword)
  const passwordReqs = getPasswordRequirements(formData.newPassword)

  const PasswordRequirement = ({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-2 text-xs">
      {met ? <Check className="w-3 h-3 text-green-600" /> : <X className="w-3 h-3 text-muted-foreground" />}
      <span className={met ? 'text-green-600' : 'text-muted-foreground'}>{label}</span>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
          <DialogDescription>Update your account password</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {success && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900">
              <Check className="w-4 h-4 text-green-600 mt-0.5" />
              <p className="text-sm text-green-900 dark:text-green-100">Password updated successfully!</p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input
              id="currentPassword"
              name="currentPassword"
              type="password"
              value={formData.currentPassword}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              value={formData.newPassword}
              onChange={handleChange}
              onBlur={() => handleBlur('newPassword')}
              className={touched.newPassword && !passwordValid ? 'border-destructive' : ''}
            />
            {touched.newPassword && formData.newPassword && (
              <div className="space-y-1 p-2 rounded bg-muted/50">
                <PasswordRequirement met={passwordReqs.length} label="8-16 characters" />
                <PasswordRequirement met={passwordReqs.uppercase} label="1 uppercase letter" />
                <PasswordRequirement met={passwordReqs.specialChar} label="1 special character" />
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !formData.currentPassword || !formData.newPassword}
              className="flex-1"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
