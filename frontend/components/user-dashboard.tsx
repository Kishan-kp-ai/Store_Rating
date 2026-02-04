'use client'

import { useState, useEffect, useMemo } from 'react'
import { Search, Star, LogOut, Loader2, Key } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/lib/context'
import { storesApi, ratingsApi, Store } from '@/lib/api'
import { ChangePasswordModal } from './modal-forms'

export function UserDashboard() {
  const { token, user, logout } = useAuth()
  const [stores, setStores] = useState<Store[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [submittingRating, setSubmittingRating] = useState<string | null>(null)
  const [showPasswordModal, setShowPasswordModal] = useState(false)

  useEffect(() => {
    if (token) {
      loadStores()
    }
  }, [token])

  const loadStores = async () => {
    if (!token) return
    setIsLoading(true)
    try {
      const data = await storesApi.getAll(token)
      setStores(data)
    } catch (error) {
      console.error('Failed to load stores:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredStores = useMemo(() => {
    const term = searchTerm.toLowerCase()
    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(term) ||
        store.address.toLowerCase().includes(term)
    )
  }, [stores, searchTerm])

  const handleRating = async (storeId: string, rating: number) => {
    if (!token) return
    setSubmittingRating(storeId)
    try {
      await ratingsApi.create({ storeId, rating }, token)
      await loadStores()
    } catch (error) {
      console.error('Failed to submit rating:', error)
    } finally {
      setSubmittingRating(null)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-foreground text-balance">
              Discover Stores
            </h1>
            <p className="text-muted-foreground mt-2">
              Welcome, {user?.name}! Search and rate your favorite stores
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowPasswordModal(true)} className="gap-2">
              <Key className="h-4 w-4" />
              Change Password
            </Button>
            <Button variant="outline" onClick={logout} className="gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-4 py-3 rounded-lg border border-border shadow-sm">
          <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <Input
            placeholder="Search by store name or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-0 bg-transparent text-lg focus-visible:ring-0"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store) => (
            <Card
              key={store.id}
              className="border-0 shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{store.name}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      {store.address}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-6">
                <div className="bg-secondary/50 dark:bg-slate-700/30 rounded-lg p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                    Overall Rating
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">
                      {store.averageRating.toFixed(1)}
                    </span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`h-5 w-5 ${
                            i <= Math.round(store.averageRating)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-muted-foreground'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    Based on {store.totalRatings} ratings
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-3">
                    Your Rating {store.userRating && <span className="text-muted-foreground">(Click to modify)</span>}
                  </p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => handleRating(store.id, rating)}
                        disabled={submittingRating === store.id}
                        className="transition-transform hover:scale-110 disabled:opacity-50"
                      >
                        <Star
                          className={`h-6 w-6 cursor-pointer transition-colors ${
                            store.userRating && store.userRating >= rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-muted-foreground hover:text-yellow-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {submittingRating === store.id && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredStores.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No stores found matching "{searchTerm}"
            </p>
          </div>
        )}
      </div>

      <ChangePasswordModal
        open={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  )
}
