import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useSubscription } from '../../hooks/useSubscription'
import { getUserAchievements } from '../../services/achievements'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'

export default function ProfilePage() {
  const { user, profile, isAdmin } = useAuth()
  const { subscription, limits } = useSubscription(user?.id || null)
  const [achievements, setAchievements] = useState<any[]>([])

  useEffect(() => {
    if (user?.id) {
      loadAchievements()
    }
  }, [user])

  const loadAchievements = async () => {
    if (!user?.id) return
    const data = await getUserAchievements(user.id)
    setAchievements(data)
  }

  return (
    <Layout space="app">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Profil</h1>
          <p className="mt-2 text-slate-600">Deine Account-Informationen und Statistiken</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Account Info */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Account-Informationen</h2>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">E-Mail</div>
                <div className="text-sm font-medium text-slate-900">{user?.email}</div>
              </div>
              {profile?.username && (
                <div>
                  <div className="text-xs text-slate-500 mb-1">Benutzername</div>
                  <div className="text-sm font-medium text-slate-900">{profile.username}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-slate-500 mb-1">Rolle</div>
                <div className="text-sm font-medium text-slate-900 capitalize">
                  {profile?.role || 'member (wird geladen...)'}
                  {isAdmin && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700">
                      ✓ Admin
                    </span>
                  )}
                  {!isAdmin && profile && (
                    <span className="ml-2 text-xs text-slate-500">
                      (Aktuell: {profile.role})
                    </span>
                  )}
                </div>
                {!profile && (
                  <div className="mt-1 text-xs text-amber-600">
                    ⚠ Profil wird geladen... Bitte warten oder Seite neu laden.
                  </div>
                )}
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Subscription</div>
                <div className="text-sm font-medium text-slate-900 capitalize">
                  {profile?.subscription_status || 'free'}
                </div>
                {profile?.subscription_status === 'free' && (
                  <Link
                    to="/pricing"
                    className="mt-2 inline-block text-xs text-emerald-600 hover:text-emerald-700"
                  >
                    Upgrade →
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Limits */}
          {limits && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Deine Limits</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-slate-500 mb-1">Module</div>
                  <div className="text-2xl font-bold text-slate-900">
                    {limits.maxModules || '∞'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Chatbot-Nachrichten</div>
                  <div className="text-2xl font-bold text-slate-900">
                    {limits.maxChatbotMessages || '∞'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Achievements */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Achievements</h2>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Erreicht</div>
                <div className="text-2xl font-bold text-slate-900">{achievements.length}</div>
              </div>
              <Link
                to="/app/achievements"
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Alle ansehen →
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Schnellzugriff</h2>
            <div className="space-y-2">
              <Link
                to="/app/learning"
                className="block rounded-xl border border-slate-200 p-3 text-sm hover:bg-slate-50 transition-colors"
              >
                → Lernmodule
              </Link>
              <Link
                to="/app/community"
                className="block rounded-xl border border-slate-200 p-3 text-sm hover:bg-slate-50 transition-colors"
              >
                → Community
              </Link>
              <Link
                to="/app/chatbot"
                className="block rounded-xl border border-slate-200 p-3 text-sm hover:bg-slate-50 transition-colors"
              >
                → Chatbot
              </Link>
              <Link
                to="/admin/dashboard"
                className={`block rounded-xl border p-3 text-sm transition-colors font-medium ${
                  isAdmin
                    ? 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                    : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                → Admin-Bereich {!isAdmin && '(Kein Zugriff)'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

