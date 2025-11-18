import { supabase } from './supabase'
import type { UserProfile } from '../types'

/**
 * Admin Service - Handles admin operations
 */

/**
 * Get all users (Admin only)
 * Note: Email is not available from user_profiles, only from auth.users
 * For now, we return users without email. Email can be fetched separately if needed.
 */
export async function getAllUsers(): Promise<(UserProfile & { email?: string })[]> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }

  // Return users without email (email would require Service Role Key)
  return (data || []).map(profile => ({
    ...profile,
    email: undefined, // Email not available without Service Role Key
  })) as (UserProfile & { email?: string })[]
}

/**
 * Update user role (Admin only)
 */
export async function updateUserRole(
  userId: string,
  role: 'admin' | 'mod' | 'member'
): Promise<boolean> {
  const { error } = await supabase
    .from('user_profiles')
    .update({ role })
    .eq('id', userId)

  if (error) {
    console.error('Error updating user role:', error)
    return false
  }

  return true
}

/**
 * Update user subscription (Admin only)
 */
export async function updateUserSubscription(
  userId: string,
  subscriptionStatus: 'free' | 'pro' | 'vip',
  planId?: string
): Promise<boolean> {
  const { error } = await supabase
    .from('user_profiles')
    .update({
      subscription_status: subscriptionStatus,
      subscription_plan_id: planId || null,
    })
    .eq('id', userId)

  if (error) {
    console.error('Error updating user subscription:', error)
    return false
  }

  return true
}

/**
 * Get platform statistics (Admin only)
 */
export async function getPlatformStats() {
  const [usersResult, coursesResult, modulesResult, messagesResult] = await Promise.all([
    supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
    supabase.from('courses').select('id', { count: 'exact', head: true }),
    supabase.from('modules').select('id', { count: 'exact', head: true }),
    supabase.from('community_messages').select('id', { count: 'exact', head: true }),
  ])

  return {
    totalUsers: usersResult.count || 0,
    totalCourses: coursesResult.count || 0,
    totalModules: modulesResult.count || 0,
    totalMessages: messagesResult.count || 0,
  }
}

/**
 * Get content flags (Moderation)
 */
export async function getContentFlags() {
  const { data, error } = await supabase
    .from('content_flags')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching content flags:', error)
    return []
  }

  return data || []
}

/**
 * Resolve content flag (Moderation)
 */
export async function resolveContentFlag(
  flagId: string,
  status: 'reviewed' | 'resolved' | 'dismissed',
  reviewedBy: string
): Promise<boolean> {
  const { error } = await supabase
    .from('content_flags')
    .update({
      status,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', flagId)

  if (error) {
    console.error('Error resolving content flag:', error)
    return false
  }

  return true
}

