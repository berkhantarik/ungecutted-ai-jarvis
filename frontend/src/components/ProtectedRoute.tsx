import React, { useRef, useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getRedirectPath, canAccessAdmin, canAccessUserApp } from '../utils/roleGuard'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requireRole?: 'admin' | 'mod' | 'member'
  requireAdmin?: boolean
  requireMember?: boolean
  redirectTo?: string
}

export function ProtectedRoute({
  children,
  requireAuth = false,
  requireRole,
  requireAdmin = false,
  requireMember = false,
  redirectTo,
}: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()
  const lastRedirectPath = useRef<string | null>(null)

  // Reset redirect path when location actually changes
  useEffect(() => {
    if (location.pathname !== lastRedirectPath.current) {
      lastRedirectPath.current = null
    }
  }, [location.pathname])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-white text-xl">Lädt...</div>
      </div>
    )
  }

  // Determine redirect path only once per route
  let redirectPath: string | null = null

  // Check authentication
  if (requireAuth && !user) {
    redirectPath = redirectTo || '/login'
  }
  // Check admin access
  else if (requireAdmin && !canAccessAdmin(profile?.role)) {
    redirectPath = redirectTo || '/app/dashboard'
  }
  // Check member access
  else if (requireMember && !canAccessUserApp(profile?.role)) {
    redirectPath = redirectTo || '/login'
  }
  // Check specific role
  else if (requireRole) {
    const hasRole = profile?.role === requireRole
    if (!hasRole) {
      redirectPath = redirectTo || getRedirectPath(profile?.role, !!user)
    }
  }

  // Only redirect if we have a path and haven't redirected to this path before
  if (redirectPath && redirectPath !== lastRedirectPath.current) {
    lastRedirectPath.current = redirectPath
    return <Navigate to={redirectPath} replace />
  }

  return <>{children}</>
}

