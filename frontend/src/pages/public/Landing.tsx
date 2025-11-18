import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getRedirectPath } from '../../utils/roleGuard'

export default function LandingPage() {
  const { user, profile, isAuthenticated, loading } = useAuth()
  
  // Don't wait for auth - show page immediately
  if (loading) {
    // Show page anyway, auth will load in background
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-slate-50 shadow-md shadow-slate-900/20">
              <span className="text-sm font-semibold tracking-tight">UA</span>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Ungecutted AI
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={getRedirectPath(profile?.role, isAuthenticated)}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Zum Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Anmelden
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-slate-50 hover:bg-slate-800 transition-colors"
                >
                  Registrieren
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Ungecutted AI
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Deine Community-Plattform für Podcast-Lernen und AI-Assistenz
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/register"
                  className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  Jetzt starten
                </Link>
                <Link
                  to="/episodes"
                  className="text-sm font-semibold leading-6 text-slate-900"
                >
                  Episoden ansehen <span aria-hidden="true">→</span>
                </Link>
              </>
            ) : (
              <Link
                to={getRedirectPath(profile?.role, isAuthenticated)}
                className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                Zum Dashboard
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

