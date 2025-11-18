import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { signOut } from '../services/auth'
import { useNavigate } from 'react-router-dom'

interface LayoutProps {
  children: React.ReactNode
  space?: 'public' | 'app' | 'admin'
}

export default function Layout({ children, space = 'public' }: LayoutProps) {
  const { user, profile, isAdmin, isMember } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to={space === 'admin' ? '/admin/dashboard' : space === 'app' ? '/app/dashboard' : '/'}>
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-slate-50 shadow-md shadow-slate-900/20">
                <span className="text-sm font-semibold tracking-tight">UA</span>
              </div>
            </Link>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Ungecutted AI
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {space === 'admin' ? 'Admin' : space === 'app' ? 'Community' : 'Platform'}
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            {space === 'app' && (
              <>
                <Link
                  to="/app/dashboard"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/app/dashboard')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/app/learning"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/app/learning')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Lernen
                </Link>
                <Link
                  to="/app/community"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/app/community')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Community
                </Link>
                <Link
                  to="/app/chatbot"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/app/chatbot')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Chatbot
                </Link>
                <Link
                  to="/app/profile"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/app/profile')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Profil
                </Link>
                {/* Admin Button - immer sichtbar für Debugging */}
                <Link
                  to="/admin/dashboard"
                  className={`ml-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-all shadow-sm hover:shadow ${
                    isAdmin
                      ? 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 hover:from-emerald-100 hover:to-emerald-200'
                      : 'border-slate-300 bg-gradient-to-r from-slate-50 to-white text-slate-700 hover:from-slate-100 hover:to-slate-50'
                  }`}
                  title={isAdmin ? 'Admin-Bereich' : 'Kein Admin-Zugriff - Rolle: ' + (profile?.role || 'unbekannt')}
                >
                  ⚡ Admin
                </Link>
              </>
            )}

            {space === 'admin' && (
              <>
                <Link
                  to="/admin/dashboard"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/dashboard')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/users"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/users')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Users
                </Link>
                <Link
                  to="/admin/content"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/content')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Content
                </Link>
                <Link
                  to="/admin/moderation"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/moderation')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Moderation
                </Link>
                <Link
                  to="/admin/ai"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/ai')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  AI Config
                </Link>
                <Link
                  to="/admin/analytics"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/analytics')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Analytics
                </Link>
                <Link
                  to="/admin/chat"
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive('/admin/chat')
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Jarvis
                </Link>
                <Link
                  to="/app/dashboard"
                  className="ml-2 rounded-full border-2 border-slate-300 bg-gradient-to-r from-slate-50 to-white px-4 py-2 text-sm font-semibold text-slate-700 hover:from-slate-100 hover:to-slate-50 transition-all shadow-sm hover:shadow"
                >
                  ← Community
                </Link>
              </>
            )}

            {space === 'public' && user && (
              <>
                {isAdmin ? (
                  <Link
                    to="/admin/dashboard"
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
                  >
                    Admin Dashboard
                  </Link>
                ) : isMember ? (
                  <Link
                    to="/app/dashboard"
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
                  >
                    Zum Dashboard
                  </Link>
                ) : null}
              </>
            )}

            {user && (
              <div className="ml-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center shadow-md">
                  <span className="text-xs font-bold text-white">
                    {profile?.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Abmelden
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main>{children}</main>
    </div>
  )
}

