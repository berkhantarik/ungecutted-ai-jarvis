import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getContentFlags, resolveContentFlag } from '../../services/admin'
import Layout from '../../components/Layout'

interface ContentFlag {
  id: string
  flagged_by: string
  content_type: string
  content_id: string
  reason?: string
  status: string
  created_at: string
}

export default function ModerationPage() {
  const { user } = useAuth()
  const [flags, setFlags] = useState<ContentFlag[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFlags()
  }, [])

  const loadFlags = async () => {
    setLoading(true)
    const data = await getContentFlags()
    setFlags(data as ContentFlag[])
    setLoading(false)
  }

  const handleResolve = async (flagId: string, status: 'reviewed' | 'resolved' | 'dismissed') => {
    if (!user?.id) return

    const success = await resolveContentFlag(flagId, status, user.id)
    if (success) {
      await loadFlags()
    }
  }

  return (
    <Layout space="admin">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">Community Moderation</h1>

        {loading ? (
          <div className="text-center py-12">Lädt...</div>
        ) : flags.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-slate-600">Keine ausstehenden Flags</p>
          </div>
        ) : (
          <div className="space-y-4">
            {flags.map((flag) => (
              <div
                key={flag.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                        {flag.content_type}
                      </span>
                      <span className="text-sm text-slate-500">
                        {new Date(flag.created_at).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                    {flag.reason && (
                      <p className="text-sm text-slate-900 mb-2">{flag.reason}</p>
                    )}
                    <p className="text-xs text-slate-500">Content ID: {flag.content_id}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleResolve(flag.id, 'resolved')}
                      className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-200 transition-colors"
                    >
                      Resolved
                    </button>
                    <button
                      onClick={() => handleResolve(flag.id, 'dismissed')}
                      className="rounded-full bg-slate-100 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

