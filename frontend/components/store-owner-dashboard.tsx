'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Star,
  TrendingUp,
  ChevronUp,
  ChevronDown,
  LogOut,
  Loader2,
  Key,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuth } from '@/lib/context'
import { storesApi, StoreWithRatings } from '@/lib/api'
import { ChangePasswordModal } from './modal-forms'

type SortDirection = 'asc' | 'desc' | null
interface SortState {
  column: string | null
  direction: SortDirection
}

export function StoreOwnerDashboard() {
  const { token, user, logout } = useAuth()
  const [stores, setStores] = useState<StoreWithRatings[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sortState, setSortState] = useState<SortState>({ column: null, direction: null })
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
      const data = await storesApi.getMyStores(token)
      setStores(data)
    } catch (error) {
      console.error('Failed to load stores:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const allRatings = useMemo(() => {
    return stores.flatMap((store) =>
      store.ratings.map((r) => ({
        ...r,
        storeName: store.name,
        storeId: store.id,
      }))
    )
  }, [stores])

  const overallAverageRating = useMemo(() => {
    if (allRatings.length === 0) return 0
    const sum = allRatings.reduce((acc, r) => acc + r.rating, 0)
    return sum / allRatings.length
  }, [allRatings])

  const getNextSortDirection = (current: SortDirection): SortDirection => {
    if (current === null) return 'asc'
    if (current === 'asc') return 'desc'
    return null
  }

  const sortedRatings = useMemo(() => {
    if (!sortState.column || !sortState.direction) return allRatings
    return [...allRatings].sort((a, b) => {
      const aVal = a[sortState.column as keyof typeof a]
      const bVal = b[sortState.column as keyof typeof b]
      if (aVal === bVal) return 0
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      const comparison = String(aVal).localeCompare(String(bVal))
      return sortState.direction === 'asc' ? comparison : -comparison
    })
  }, [allRatings, sortState])

  const handleSort = (column: string) => {
    setSortState((prev) => ({
      column,
      direction: prev.column === column ? getNextSortDirection(prev.direction) : 'asc',
    }))
  }

  const SortIcon = ({ column }: { column: string }) => {
    if (sortState.column !== column) return null
    return sortState.direction === 'asc' ? (
      <ChevronUp className="inline h-4 w-4" />
    ) : (
      <ChevronDown className="inline h-4 w-4" />
    )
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
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-foreground text-balance">
              Store Analytics
            </h1>
            <p className="text-muted-foreground mt-2">
              Welcome, {user?.name}! View ratings and customer feedback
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Your Stores
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stores.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Active stores</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Reviews
              </CardTitle>
              <Star className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{allRatings.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Across all stores</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Rating
              </CardTitle>
              <Star className="h-5 w-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{overallAverageRating.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground mt-1">Overall satisfaction</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Your Stores Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stores.map((store) => (
                <div
                  key={store.id}
                  className="flex items-center justify-between p-4 bg-secondary/50 dark:bg-slate-700/30 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-foreground">{store.name}</p>
                    <p className="text-sm text-muted-foreground">{store.address}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-2xl font-bold">{store.averageRating.toFixed(1)}</span>
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    </div>
                    <p className="text-xs text-muted-foreground">{store.ratings.length} reviews</p>
                  </div>
                </div>
              ))}
              {stores.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No stores assigned to your account yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Customer Ratings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleSort('userName')}>
                      Customer Name <SortIcon column="userName" />
                    </TableHead>
                    <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleSort('userEmail')}>
                      Email <SortIcon column="userEmail" />
                    </TableHead>
                    <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleSort('storeName')}>
                      Store <SortIcon column="storeName" />
                    </TableHead>
                    <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleSort('rating')}>
                      Rating <SortIcon column="rating" />
                    </TableHead>
                    <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleSort('createdAt')}>
                      Date <SortIcon column="createdAt" />
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRatings.map((rating) => (
                    <TableRow key={rating.id}>
                      <TableCell className="font-medium">{rating.userName}</TableCell>
                      <TableCell>{rating.userEmail}</TableCell>
                      <TableCell>{rating.storeName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i <= rating.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-muted-foreground'
                              }`}
                            />
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(rating.createdAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {allRatings.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No ratings yet. Start collecting customer reviews!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ChangePasswordModal
        open={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  )
}
