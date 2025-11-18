import { Link } from 'react-router-dom'
import { useSubscription } from '../../hooks/useSubscription'
import { useAuth } from '../../hooks/useAuth'

export default function PricingPage() {
  const { user } = useAuth()
  const { plans, loading } = useSubscription(user?.id || null)

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">Preise</h1>
          <p className="mt-4 text-slate-600">Wähle den Plan, der zu dir passt</p>
        </div>

        {loading ? (
          <div className="mt-12 text-center">Lädt...</div>
        ) : (
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-xl font-semibold text-slate-900">{plan.name}</h3>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-slate-900">
                    €{plan.price_monthly}
                  </span>
                  <span className="text-slate-600">/Monat</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-emerald-500">✓</span>
                      <span className="text-sm text-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={user ? '/app' : '/register'}
                  className="mt-6 block w-full rounded-full bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-slate-800 transition-colors"
                >
                  {user ? 'Zum Dashboard' : 'Jetzt starten'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

