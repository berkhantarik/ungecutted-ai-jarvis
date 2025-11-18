export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at?: string
}

export interface Conversation {
  id: string
  title?: string
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email?: string
}

// ============================================================================
// User Roles & Profiles
// ============================================================================

export type UserRole = 'admin' | 'mod' | 'member'
export type SubscriptionStatus = 'free' | 'pro' | 'vip'

export interface UserProfile {
  id: string
  username?: string
  full_name?: string
  avatar_url?: string
  role: UserRole
  subscription_status: SubscriptionStatus
  subscription_plan_id?: string
  subscription_expires_at?: string
  created_at: string
  updated_at: string
}

export interface AuthUser {
  id: string
  email?: string
  profile?: UserProfile
}

// ============================================================================
// Subscription Types
// ============================================================================

export interface SubscriptionPlan {
  id: string
  name: string
  price_monthly: number
  price_yearly: number
  features: string[]
  max_modules?: number
  max_chatbot_messages?: number
  created_at: string
}

export interface Subscription {
  id: string
  user_id: string
  plan_id: string
  status: 'active' | 'canceled' | 'expired' | 'past_due'
  stripe_subscription_id?: string
  current_period_start?: string
  current_period_end?: string
  cancel_at_period_end: boolean
  created_at: string
  updated_at: string
}

