import { useState, useEffect } from 'react'
import { getPlatformStats } from '../../services/admin'
import Layout from '../../components/Layout'

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalModules: 0,
    totalMessages: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    setLoading(true)
    const data = await getPlatformStats()
    setStats(data)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Lädt...</div>
      </div>
    )
  }

  return (
    <Layout space="admin">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">Analytics & Reports</h1>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-sm text-slate-600 mb-1">Gesamt User</div>
            <div className="text-3xl font-bold text-slate-900">{stats.totalUsers}</div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-sm text-slate-600 mb-1">Kurse</div>
            <div className="text-3xl font-bold text-slate-900">{stats.totalCourses}</div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-sm text-slate-600 mb-1">Module</div>
            <div className="text-3xl font-bold text-slate-900">{stats.totalModules}</div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-sm text-slate-600 mb-1">Nachrichten</div>
            <div className="text-3xl font-bold text-slate-900">{stats.totalMessages}</div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

