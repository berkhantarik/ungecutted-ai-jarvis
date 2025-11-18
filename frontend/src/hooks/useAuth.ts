import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { getCurrentUser, getUserProfile } from '../services/auth'
import type { AuthUser, UserProfile } from '../types'

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    // Set loading to false quickly - don't block the UI
    setTimeout(() => {
      if (mounted) {
        setLoading(false)
      }
    }, 150)

    // Load initial session
    const loadInitialAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (!mounted) return

        if (error) {
          console.error('Error getting session:', error)
          return
        }

        if (session?.user) {
          try {
            const authUser = await getCurrentUser()
            if (mounted) {
              setUser(authUser)
              setProfile(authUser?.profile || null)
            }
          } catch (error) {
            console.error('Error loading user:', error)
            // Continue anyway - user might not have profile yet
          }
        }
      } catch (error) {
        console.error('Error in auth:', error)
      }
    }

    loadInitialAuth()

    // Listen for auth changes - BUT ONLY react to SIGN_IN and SIGN_OUT
    // IGNORE TOKEN_REFRESHED and other events that cause loops
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return
      
      // CRITICAL: Only react to actual sign in/out events
      // Ignore TOKEN_REFRESHED, USER_UPDATED, etc. to prevent loops
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') {
        return // Ignore all other events
      }
      
      // For SIGNED_OUT, clear state immediately
      if (event === 'SIGNED_OUT') {
        if (mounted) {
          setUser(null)
          setProfile(null)
        }
        return
      }
      
      // For SIGNED_IN, always update (but getCurrentUser will handle caching)
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          const authUser = await getCurrentUser()
          if (mounted) {
            setUser(authUser)
            setProfile(authUser?.profile || null)
          }
        } catch (error) {
          console.error('Error loading user:', error)
        }
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, []) // Empty deps - only run once on mount

  const refreshProfile = async () => {
    if (user?.id) {
      const updatedProfile = await getUserProfile(user.id)
      setProfile(updatedProfile)
      if (updatedProfile) {
        setUser({ ...user, profile: updatedProfile })
      }
    }
  }

  return {
    user,
    profile,
    loading,
    refreshProfile,
    isAuthenticated: !!user,
    isAdmin: profile?.role === 'admin',
    isModerator: profile?.role === 'mod' || profile?.role === 'admin',
    isMember: profile?.role === 'member' || profile?.role === 'mod' || profile?.role === 'admin',
    role: profile?.role || null,
    subscriptionStatus: profile?.subscription_status || null,
  }
}

