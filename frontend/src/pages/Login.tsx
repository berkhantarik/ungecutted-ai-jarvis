import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { getCurrentUser } from '../services/auth'
import { getRedirectPath } from '../utils/roleGuard'
import AuthLayout from '../components/AuthLayout'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (!data.user) {
        throw new Error('Login fehlgeschlagen - kein User erhalten')
      }

      // Try to get user with profile, but don't wait too long
      let user = null
      try {
        const userPromise = getCurrentUser()
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 3000)
        )
        user = await Promise.race([userPromise, timeoutPromise]) as any
      } catch (error) {
        console.warn('Could not load user profile immediately:', error)
        // Continue anyway - profile might be created by trigger
        user = {
          id: data.user.id,
          email: data.user.email,
          profile: null
        }
      }

      // Determine redirect path
      const redirectPath = getRedirectPath(user?.profile?.role, !!user)
      
      // Navigate immediately
      navigate(redirectPath)
      
      // Reset loading after navigation starts
      setTimeout(() => setLoading(false), 100)
    } catch (error: any) {
      console.error('Login error:', error)
      setError(error.message || 'Ein Fehler ist aufgetreten')
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Willkommen zurück"
      subtitle="Melde dich an, um deine Ungecutted AI Jarvis‑Konsole zu öffnen."
      footer={
        <>
          Noch kein Konto?{' '}
          <Link
            to="/register"
            className="font-medium text-slate-900 hover:text-slate-700"
          >
            Jetzt registrieren
          </Link>
        </>
      }
    >
      <form className="space-y-6" onSubmit={handleLogin}>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs">
            {error}
          </div>
        )}
        <div className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              E-Mail-Adresse
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all"
              placeholder="deine@email.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Passwort
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-50 shadow-md shadow-slate-900/30 transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-slate-50/10 via-slate-50/0 to-slate-50/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative">
            {loading ? 'Jarvis wird vorbereitet…' : 'In die Konsole einloggen'}
          </span>
        </button>
      </form>
    </AuthLayout>
  )
}

