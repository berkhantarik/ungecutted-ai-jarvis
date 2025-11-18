import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getSubscriptionPlan } from '../../services/subscription'
import { createCheckoutSession } from '../../services/billing'
import type { SubscriptionPlan } from '../../types'

export default function CheckoutPage() {
  const { planId } = useParams<{ planId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null)
  const [isYearly, setIsYearly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (planId) {
      loadPlan()
    }
  }, [planId])

  const loadPlan = async () => {
    if (!planId) return

    setLoading(true)
    const data = await getSubscriptionPlan(planId)
    setPlan(data)
    setLoading(false)
  }

  const handleCheckout = async () => {
    if (!user?.id || !plan || !planId) return

    setProcessing(true)
    try {
      // In production, this would redirect to Stripe Checkout
      const session = await createCheckoutSession(
        user.id,
        planId,
        isYearly ? 'yearly_price_id' : 'monthly_price_id',
        isYearly
      )

      if (session) {
        // In production: window.location.href = session.url
        // For now, simulate success
        navigate('/app/profile?success=true')
      }
    } catch (error) {
      console.error('Checkout error:', error)
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Lädt...</div>
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Plan nicht gefunden</div>
      </div>
    )
  }

  const price = isYearly ? plan.price_yearly : plan.price_monthly
  const savings = isYearly ? ((plan.price_monthly * 12 - plan.price_yearly) / (plan.price_monthly * 12)) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8 text-center">Checkout</h1>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">{plan.name} Plan</h2>
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() => setIsYearly(false)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  !isYearly
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Monatlich
              </button>
              <button
                onClick={() => setIsYearly(true)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  isYearly
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Jährlich
                {savings > 0 && (
                  <span className="ml-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                    {Math.round(savings)}% sparen
                  </span>
                )}
              </button>
            </div>
            <div className="text-4xl font-bold text-slate-900">
              €{price.toFixed(2)}
              <span className="text-lg text-slate-600">/{isYearly ? 'Jahr' : 'Monat'}</span>
            </div>
          </div>

          <div className="space-y-3 mb-8">
            {plan.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-emerald-500">✓</span>
                <span className="text-sm text-slate-700">{feature}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleCheckout}
            disabled={processing}
            className="w-full rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? 'Wird verarbeitet...' : 'Jetzt abonnieren'}
          </button>

          <p className="text-xs text-slate-500 text-center mt-4">
            Sichere Zahlung über Stripe. Du kannst jederzeit kündigen.
          </p>
        </div>
      </div>
    </div>
  )
}

