import { useState, useEffect } from 'react'
import {
  getSubscriptionPlans,
  getUserSubscription,
  hasActiveSubscription,
  getSubscriptionLimits,
  canAccessFeature,
} from '../services/subscription'
import type { SubscriptionPlan, Subscription } from '../types'

export function useSubscription(userId: string | null) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [limits, setLimits] = useState<{
    maxModules: number | null
    maxChatbotMessages: number | null
  } | null>(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    loadData()
  }, [userId])

  const loadData = async () => {
    if (!userId) return

    setLoading(true)
    try {
      const [plansData, subscriptionData, limitsData] = await Promise.all([
        getSubscriptionPlans(),
        getUserSubscription(userId),
        getSubscriptionLimits(userId),
      ])

      setPlans(plansData)
      setSubscription(subscriptionData)
      setLimits(limitsData)
    } catch (error) {
      console.error('Error loading subscription data:', error)
    } finally {
      setLoading(false)
    }
  }

  const refresh = async () => {
    if (userId) {
      await loadData()
    }
  }

  const checkFeatureAccess = async (feature: 'unlimited_modules' | 'unlimited_chatbot' | 'priority_support') => {
    if (!userId) return false
    return canAccessFeature(userId, feature)
  }

  const checkActiveSubscription = async () => {
    if (!userId) return false
    return hasActiveSubscription(userId)
  }

  return {
    plans,
    subscription,
    limits,
    loading,
    refresh,
    checkFeatureAccess,
    checkActiveSubscription,
    hasActiveSubscription: subscription?.status === 'active',
    isPro: subscription && (subscription.status === 'active'),
    isVip: subscription && (subscription.status === 'active'),
  }
}

