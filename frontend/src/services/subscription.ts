import { supabase } from './supabase'
import type { SubscriptionPlan, Subscription } from '../types'

/**
 * Subscription Service - Handles subscription plans and user subscriptions
 */

/**
 * Get all subscription plans
 */
export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .order('price_monthly', { ascending: true })

  if (error) {
    console.error('Error fetching subscription plans:', error)
    return []
  }

  return (data || []).map(plan => ({
    ...plan,
    features: Array.isArray(plan.features) ? plan.features : [],
  })) as SubscriptionPlan[]
}

/**
 * Get subscription plan by ID
 */
export async function getSubscriptionPlan(planId: string): Promise<SubscriptionPlan | null> {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('id', planId)
    .single()

  if (error) {
    console.error('Error fetching subscription plan:', error)
    return null
  }

  return {
    ...data,
    features: Array.isArray(data.features) ? data.features : [],
  } as SubscriptionPlan
}

/**
 * Get user's current subscription
 */
export async function getUserSubscription(userId: string): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error) {
    // No active subscription found
    if (error.code === 'PGRST116') {
      return null
    }
    console.error('Error fetching user subscription:', error)
    return null
  }

  return data as Subscription
}

/**
 * Get all user subscriptions (including inactive)
 */
export async function getUserSubscriptions(userId: string): Promise<Subscription[]> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching user subscriptions:', error)
    return []
  }

  return (data || []) as Subscription[]
}

/**
 * Check if user has active subscription
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId)
  if (!subscription) return false

  // Check if subscription is still valid
  if (subscription.current_period_end) {
    const endDate = new Date(subscription.current_period_end)
    return endDate > new Date()
  }

  return subscription.status === 'active'
}

/**
 * Check if user can access feature based on subscription
 */
export async function canAccessFeature(
  userId: string,
  feature: 'unlimited_modules' | 'unlimited_chatbot' | 'priority_support'
): Promise<boolean> {
  const subscription = await getUserSubscription(userId)
  if (!subscription) {
    // Free tier - limited access
    return false
  }

  const plan = await getSubscriptionPlan(subscription.plan_id)
  if (!plan) return false

  // Check plan features
  if (plan.features.includes(feature)) {
    return true
  }

  // Pro and VIP have unlimited modules and chatbot
  if (plan.name === 'Pro' || plan.name === 'VIP') {
    if (feature === 'unlimited_modules' || feature === 'unlimited_chatbot') {
      return true
    }
  }

  return false
}

/**
 * Get subscription limits for user
 */
export async function getSubscriptionLimits(userId: string): Promise<{
  maxModules: number | null
  maxChatbotMessages: number | null
}> {
  const subscription = await getUserSubscription(userId)
  
  if (!subscription) {
    // Free tier limits
    const freePlan = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('name', 'Free')
      .single()

    if (freePlan.data) {
      return {
        maxModules: freePlan.data.max_modules || 3,
        maxChatbotMessages: freePlan.data.max_chatbot_messages || 50,
      }
    }

    return {
      maxModules: 3,
      maxChatbotMessages: 50,
    }
  }

  const plan = await getSubscriptionPlan(subscription.plan_id)
  if (!plan) {
    return {
      maxModules: 3,
      maxChatbotMessages: 50,
    }
  }

  return {
    maxModules: plan.max_modules || null,
    maxChatbotMessages: plan.max_chatbot_messages || null,
  }
}

