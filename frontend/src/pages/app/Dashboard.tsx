import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useSubscription } from '../../hooks/useSubscription'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import { getCourses } from '../../services/content'
import { getChannels } from '../../services/community'
import { getUserAchievements } from '../../services/achievements'
import type { Course } from '../../services/content'
import type { CommunityChannel } from '../../services/community'

export default function UserDashboard() {
  const { user, profile } = useAuth()
  const { subscription, limits } = useSubscription(user?.id || null)
  const [courses, setCourses] = useState<Course[]>([])
  const [channels, setChannels] = useState<CommunityChannel[]>([])
  const [achievementsCount, setAchievementsCount] = useState(0)
  const [stats, setStats] = useState({
    completedLessons: 0,
    totalLessons: 0,
    communityMessages: 0,
  })

  useEffect(() => {
    loadData()
  }, [user])

  const loadData = async () => {
    if (!user?.id) return

    // Load courses
    const coursesData = await getCourses()
    setCourses(coursesData.filter(c => c.is_published).slice(0, 3))

    // Load channels
    const channelsData = await getChannels()
    setChannels(channelsData.slice(0, 3))

    // Load achievements
    const achievements = await getUserAchievements(user.id)
    setAchievementsCount(achievements.length)

    // TODO: Load real stats from API
    setStats({
      completedLessons: 0,
      totalLessons: 0,
      communityMessages: 0,
    })
  }

  const progressPercentage = stats.totalLessons > 0 
    ? Math.round((stats.completedLessons / stats.totalLessons) * 100) 
    : 0

  return (
    <Layout space="app">
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
        <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Willkommen zurück{profile?.username ? `, ${profile.username}` : ''}!
          </h1>
            <p className="mt-2 text-sm text-slate-500">Dein Community-Dashboard</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-[0_22px_60px_rgba(15,23,42,0.15)] transition-shadow">
              <div className="text-xs text-slate-600 mb-1">Abgeschlossene Lektionen</div>
            <div className="text-3xl font-bold text-slate-900">{stats.completedLessons}</div>
            {stats.totalLessons > 0 && (
              <div className="mt-2 text-xs text-slate-500">
                von {stats.totalLessons} Lektionen ({progressPercentage}%)
              </div>
            )}
          </div>

            <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-[0_22px_60px_rgba(15,23,42,0.15)] transition-shadow">
              <div className="text-xs text-slate-600 mb-1">Achievements</div>
            <div className="text-3xl font-bold text-slate-900">{achievementsCount}</div>
              <Link to="/app/achievements" className="mt-2 text-xs text-slate-500 hover:text-slate-900 transition-colors">
              Alle ansehen →
            </Link>
          </div>

            <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-[0_22px_60px_rgba(15,23,42,0.15)] transition-shadow">
              <div className="text-xs text-slate-600 mb-1">Community-Nachrichten</div>
            <div className="text-3xl font-bold text-slate-900">{stats.communityMessages}</div>
          </div>

            <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-[0_22px_60px_rgba(15,23,42,0.15)] transition-shadow">
              <div className="text-xs text-slate-600 mb-1">Subscription</div>
            <div className="text-lg font-bold text-slate-900 capitalize">
              {profile?.subscription_status || 'Free'}
            </div>
            {profile?.subscription_status === 'free' && (
                <Link to="/pricing" className="mt-2 text-xs text-emerald-600 hover:text-emerald-700 transition-colors">
                Upgrade →
              </Link>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/app/learning"
              className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-lg transition-all hover:scale-[1.01]"
          >
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-900/5 blur-2xl" />
              </div>
              <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Lernmodule</h2>
                  <span className="text-slate-400 group-hover:text-slate-900 transition-colors">→</span>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              {courses.length > 0 
                ? `${courses.length} Kurse verfügbar`
                : 'Starte deine Lernreise'}
            </p>
            {courses.length > 0 && (
              <div className="space-y-2">
                {courses.map(course => (
                  <div key={course.id} className="text-xs text-slate-500">
                    • {course.title}
                  </div>
                ))}
              </div>
            )}
              </div>
          </Link>

          <Link
            to="/app/community"
              className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-lg transition-all hover:scale-[1.01]"
          >
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-900/5 blur-2xl" />
              </div>
              <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Community</h2>
                  <span className="text-slate-400 group-hover:text-slate-900 transition-colors">→</span>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              {channels.length > 0
                ? `${channels.length} Channels verfügbar`
                : 'Tritt der Community bei'}
            </p>
            {channels.length > 0 && (
              <div className="space-y-2">
                {channels.map(channel => (
                  <div key={channel.id} className="text-xs text-slate-500">
                    # {channel.name}
                  </div>
                ))}
              </div>
            )}
              </div>
          </Link>

          <Link
            to="/app/chatbot"
              className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-lg transition-all hover:scale-[1.01]"
          >
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-900/5 blur-2xl" />
              </div>
              <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">AI Chatbot</h2>
                  <span className="text-slate-400 group-hover:text-slate-900 transition-colors">→</span>
            </div>
            <p className="text-sm text-slate-600">
              Stelle Fragen zu Podcast-Inhalten und Lernmodulen
            </p>
              </div>
          </Link>
        </div>

        {/* Admin Quick Access */}
        {profile?.role === 'admin' && (
            <div className="mb-8 rounded-3xl border border-emerald-200/50 bg-gradient-to-br from-emerald-50/80 to-emerald-100/80 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)]">
            <div className="flex items-center justify-between">
              <div>
                  <h2 className="text-lg font-semibold text-emerald-900 mb-2">⚡ Admin-Bereich</h2>
                  <p className="text-sm text-emerald-700">
                  Zugriff auf Verwaltung, Jarvis & Analytics
                </p>
              </div>
              <Link
                to="/admin/dashboard"
                  className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-700 transition-colors shadow-md hover:shadow-lg"
              >
                Zum Admin →
              </Link>
            </div>
          </div>
        )}

        {/* Limits & Subscription */}
        {limits && (
            <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)]">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">Deine Limits</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                  <div className="text-xs text-slate-600 mb-1">Module</div>
                <div className="text-2xl font-bold text-slate-900">
                  {limits.maxModules || '∞'}
                </div>
              </div>
              <div>
                  <div className="text-xs text-slate-600 mb-1">Chatbot-Nachrichten</div>
                <div className="text-2xl font-bold text-slate-900">
                  {limits.maxChatbotMessages || '∞'}
                </div>
              </div>
            </div>
            {profile?.subscription_status === 'free' && (
              <Link
                to="/pricing"
                  className="mt-4 inline-block rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors shadow-sm hover:shadow-md"
              >
                Upgrade für mehr Features
              </Link>
            )}
          </div>
        )}
        </div>
      </div>
    </Layout>
  )
}
