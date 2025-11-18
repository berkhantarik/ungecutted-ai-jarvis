import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { getCurrentUser } from '../services/auth'
import { getRedirectPath } from '../utils/roleGuard'
import AuthLayout from '../components/AuthLayout'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwörter stimmen nicht überein')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Passwort muss mindestens 6 Zeichen lang sein')
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) throw error

      // Wait a bit for profile to be created by trigger
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Get user with profile to determine redirect
      const user = await getCurrentUser()
      const redirectPath = getRedirectPath(user?.profile?.role, !!user)
      navigate(redirectPath)
    } catch (error: any) {
      setError(error.message || 'Ein Fehler ist aufgetreten')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Account erstellen"
      subtitle="Lege deinen Zugang zur Ungecutted AI Jarvis‑Konsole an."
      footer={
        <>
          Bereits ein Konto?{' '}
          <Link to="/login" className="font-medium text-slate-900 hover:text-slate-700">
            Jetzt anmelden
          </Link>
        </>
      }
    >
      <form className="space-y-6" onSubmit={handleRegister}>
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
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all"
              placeholder="Mindestens 6 Zeichen"
            />
          </div>
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Passwort bestätigen
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all"
              placeholder="Passwort wiederholen"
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
            {loading ? 'Account wird angelegt…' : 'Account erstellen'}
          </span>
        </button>
      </form>
    </AuthLayout>
  )
}

