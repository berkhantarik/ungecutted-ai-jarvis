import { supabase } from './supabase'
import type { UserProfile, UserRole, SubscriptionStatus } from '../types'

/**
 * Auth Service - Handles authentication and user roles
 */

export interface AuthUser {
  id: string
  email?: string
  profile?: UserProfile
}

/**
 * Get current user with profile
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error || !user) {
      return null
    }

    // Try to get profile, but don't fail if it doesn't exist yet
    let profile = null
    try {
      profile = await getUserProfile(user.id)
    } catch (error: any) {
      // Profile might not exist yet - that's OK
      if (error?.code === 'PGRST116') {
        // Profile doesn't exist - will be created by trigger
        console.log('Profile not found yet, will be created by trigger')
      } else {
        console.warn('Error loading profile:', error)
      }
    }
    
    return {
      id: user.id,
      email: user.email,
      profile: profile || undefined
    }
  } catch (error) {
    console.error('Error in getCurrentUser:', error)
    return null
  }
}

/**
 * Get user profile by user ID
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      // Profile might not exist yet - that's OK for new users
      if (error.code === 'PGRST116') {
        console.log('User profile not found, will be created on first login')
        return null
      }
      console.error('Error fetching user profile:', error)
      return null
    }

    return data as UserProfile
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return null
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating user profile:', error)
    return null
  }

  return data as UserProfile
}

/**
 * Check if user has specific role
 */
export async function hasRole(userId: string, role: UserRole): Promise<boolean> {
  const profile = await getUserProfile(userId)
  return profile?.role === role
}

/**
 * Check if user is admin
 */
export async function isAdmin(userId: string): Promise<boolean> {
  return hasRole(userId, 'admin')
}

/**
 * Check if user is moderator
 */
export async function isModerator(userId: string): Promise<boolean> {
  const profile = await getUserProfile(userId)
  return profile?.role === 'mod' || profile?.role === 'admin'
}

/**
 * Check if user is member (member, mod, or admin)
 */
export async function isMember(userId: string): Promise<boolean> {
  const profile = await getUserProfile(userId)
  return profile?.role === 'member' || profile?.role === 'mod' || profile?.role === 'admin'
}

/**
 * Get user role
 */
export async function getUserRole(userId: string): Promise<UserRole | null> {
  const profile = await getUserProfile(userId)
  return profile?.role || null
}

/**
 * Get subscription status
 */
export async function getSubscriptionStatus(userId: string): Promise<SubscriptionStatus | null> {
  const profile = await getUserProfile(userId)
  return profile?.subscription_status || null
}

/**
 * Check if user has active subscription
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const profile = await getUserProfile(userId)
  if (!profile) return false

  // Free tier is always "active" but limited
  if (profile.subscription_status === 'free') return true

  // Check if subscription is expired
  if (profile.subscription_expires_at) {
    const expiresAt = new Date(profile.subscription_expires_at)
    return expiresAt > new Date()
  }

  return profile.subscription_status === 'pro' || profile.subscription_status === 'vip'
}

/**
 * Sign out
 */
export async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}

