import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getAllUsers, updateUserRole, updateUserSubscription } from '../../services/admin'
import type { UserProfile } from '../../types'
import Layout from '../../components/Layout'

type UserWithEmail = UserProfile & { email?: string }

export default function UserManagementPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<UserWithEmail[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    setLoading(true)
    const data = await getAllUsers()
    setUsers(data)
    setLoading(false)
  }

  const handleUpdateRole = async (userId: string, newRole: 'admin' | 'mod' | 'member') => {
    const success = await updateUserRole(userId, newRole)
    if (success) {
      await loadUsers()
    }
  }

  const handleUpdateSubscription = async (
    userId: string,
    newStatus: 'free' | 'pro' | 'vip'
  ) => {
    const success = await updateUserSubscription(userId, newStatus)
    if (success) {
      await loadUsers()
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Layout space="admin">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
          <input
            type="text"
            placeholder="Suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">Lädt...</div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Rolle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Subscription
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Aktionen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">
                        {user.username || user.email || 'Unbekannt'}
                      </div>
                      {user.email && (
                        <div className="text-sm text-slate-500">{user.email}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          handleUpdateRole(user.id, e.target.value as 'admin' | 'mod' | 'member')
                        }
                        disabled={user.id === currentUser?.id}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none disabled:opacity-50"
                      >
                        <option value="member">Member</option>
                        <option value="mod">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={user.subscription_status}
                        onChange={(e) =>
                          handleUpdateSubscription(
                            user.id,
                            e.target.value as 'free' | 'pro' | 'vip'
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
                      >
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                        <option value="vip">VIP</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {new Date(user.created_at).toLocaleDateString('de-DE')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

