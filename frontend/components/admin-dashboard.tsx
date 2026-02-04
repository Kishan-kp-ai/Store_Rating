'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  BarChart3,
  Building2,
  Users,
  Search,
  Plus,
  ChevronUp,
  ChevronDown,
  LogOut,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuth } from '@/lib/context'
import { usersApi, storesApi, dashboardApi, User, Store } from '@/lib/api'
import { AddUserModal, AddStoreModal } from './modal-forms'

type TabType = 'users' | 'stores'
type SortDirection = 'asc' | 'desc' | null
interface SortState {
  column: string | null
  direction: SortDirection
}

export function AdminDashboard() {
  const { token, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('users')
  const [users, setUsers] = useState<User[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [userSort, setUserSort] = useState<SortState>({ column: null, direction: null })
  const [storeSort, setStoreSort] = useState<SortState>({ column: null, direction: null })
  const [userSearch, setUserSearch] = useState('')
  const [storeSearch, setStoreSearch] = useState('')
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [showAddStoreModal, setShowAddStoreModal] = useState(false)

  useEffect(() => {
    if (token) {
      loadData()
    }
  }, [token])

  const loadData = async () => {
    if (!token) return
    setIsLoading(true)
    try {
      const [usersData, storesData, statsData] = await Promise.all([
        usersApi.getAll(token),
        storesApi.getAll(token),
        dashboardApi.getAdminStats(token),
      ])
      setUsers(usersData)
      setStores(storesData)
      setStats(statsData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getNextSortDirection = (current: SortDirection): SortDirection => {
    if (current === null) return 'asc'
    if (current === 'asc') return 'desc'
    return null
  }

  const sortData = <T extends Record<string, unknown>>(
    data: T[],
    column: string | null,
    direction: SortDirection
  ): T[] => {
    if (!column || !direction) return data
    return [...data].sort((a, b) => {
      const aVal = a[column]
      const bVal = b[column]
      if (aVal === bVal) return 0
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      const comparison = String(aVal).localeCompare(String(bVal))
      return direction === 'asc' ? comparison : -comparison
    })
  }

  const filterData = <T extends Record<string, unknown>>(
    data: T[],
    search: string,
    fields: string[]
  ): T[] => {
    if (!search) return data
    const term = search.toLowerCase()
    return data.filter((item) =>
      fields.some((field) =>
        String(item[field] || '').toLowerCase().includes(term)
      )
    )
  }

  const filteredAndSortedUsers = useMemo(() => {
    let result = filterData(users, userSearch, ['name', 'email', 'address'])
    result = sortData(result, userSort.column, userSort.direction)
    return result
  }, [users, userSearch, userSort])

  const filteredAndSortedStores = useMemo(() => {
    let result = filterData(stores, storeSearch, ['name', 'address'])
    result = sortData(result, storeSort.column, storeSort.direction)
    return result
  }, [stores, storeSearch, storeSort])

  const handleUserSort = (column: string) => {
    setUserSort((prev) => ({
      column,
      direction: prev.column === column ? getNextSortDirection(prev.direction) : 'asc',
    }))
  }

  const handleStoreSort = (column: string) => {
    setStoreSort((prev) => ({
      column,
      direction: prev.column === column ? getNextSortDirection(prev.direction) : 'asc',
    }))
  }

  const SortIcon = ({ column, sortState }: { column: string; sortState: SortState }) => {
    if (sortState.column !== column) return null
    return sortState.direction === 'asc' ? (
      <ChevronUp className="inline h-4 w-4" />
    ) : (
      <ChevronDown className="inline h-4 w-4" />
    )
  }

  const handleUserAdded = () => {
    loadData()
    setShowAddUserModal(false)
  }

  const handleStoreAdded = () => {
    loadData()
    setShowAddStoreModal(false)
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
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-foreground text-balance">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage users, stores, and ratings
            </p>
          </div>
          <Button variant="outline" onClick={logout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Users
              </CardTitle>
              <Users className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">Active users on platform</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Stores
              </CardTitle>
              <Building2 className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalStores}</div>
              <p className="text-xs text-muted-foreground mt-1">Registered stores</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Ratings
              </CardTitle>
              <BarChart3 className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalRatings}</div>
              <p className="text-xs text-muted-foreground mt-1">All time ratings</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4 border-b border-border">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'users'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Users Management
          </button>
          <button
            onClick={() => setActiveTab('stores')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'stores'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Stores Management
          </button>
        </div>

        {activeTab === 'users' && (
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Users</CardTitle>
              <Button className="gap-2" size="sm" onClick={() => setShowAddUserModal(true)}>
                <Plus className="h-4 w-4" />
                Add User
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 bg-input px-4 py-2 rounded-lg border border-border">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or address..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="border-0 bg-transparent focus-visible:ring-0"
                />
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleUserSort('name')}>
                        Name <SortIcon column="name" sortState={userSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleUserSort('email')}>
                        Email <SortIcon column="email" sortState={userSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleUserSort('address')}>
                        Address <SortIcon column="address" sortState={userSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleUserSort('role')}>
                        Role <SortIcon column="role" sortState={userSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleUserSort('createdAt')}>
                        Joined <SortIcon column="createdAt" sortState={userSort} />
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell className="max-w-xs truncate">{user.address}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            {user.role.replace('_', ' ')}
                          </span>
                        </TableCell>
                        <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'stores' && (
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Stores</CardTitle>
              <Button className="gap-2" size="sm" onClick={() => setShowAddStoreModal(true)}>
                <Plus className="h-4 w-4" />
                Add Store
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 bg-input px-4 py-2 rounded-lg border border-border">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or address..."
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  className="border-0 bg-transparent focus-visible:ring-0"
                />
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleStoreSort('name')}>
                        Store Name <SortIcon column="name" sortState={storeSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleStoreSort('address')}>
                        Address <SortIcon column="address" sortState={storeSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleStoreSort('averageRating')}>
                        Avg Rating <SortIcon column="averageRating" sortState={storeSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleStoreSort('totalRatings')}>
                        Total Ratings <SortIcon column="totalRatings" sortState={storeSort} />
                      </TableHead>
                      <TableHead className="cursor-pointer hover:text-foreground" onClick={() => handleStoreSort('createdAt')}>
                        Created <SortIcon column="createdAt" sortState={storeSort} />
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedStores.map((store) => (
                      <TableRow key={store.id}>
                        <TableCell className="font-medium">{store.name}</TableCell>
                        <TableCell className="max-w-xs truncate">{store.address}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">★</span>
                            <span className="font-medium">{store.averageRating.toFixed(1)}</span>
                          </div>
                        </TableCell>
                        <TableCell>{store.totalRatings}</TableCell>
                        <TableCell>{new Date(store.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <AddUserModal
        open={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onSuccess={handleUserAdded}
      />

      <AddStoreModal
        open={showAddStoreModal}
        onClose={() => setShowAddStoreModal(false)}
        onSuccess={handleStoreAdded}
        users={users.filter(u => u.role !== 'admin')}
      />
    </div>
  )
}
