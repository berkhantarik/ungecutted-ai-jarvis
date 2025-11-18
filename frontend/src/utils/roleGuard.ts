import type { UserRole } from '../types'

/**
 * Role Guard Utilities
 * Helper functions for role-based access control
 */

export function hasRole(userRole: UserRole | null | undefined, requiredRole: UserRole): boolean {
  if (!userRole) return false

  const roleHierarchy: Record<UserRole, number> = {
    member: 1,
    mod: 2,
    admin: 3,
  }

  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

export function isAdmin(userRole: UserRole | null | undefined): boolean {
  return userRole === 'admin'
}

export function isModerator(userRole: UserRole | null | undefined): boolean {
  return userRole === 'mod' || userRole === 'admin'
}

export function isMember(userRole: UserRole | null | undefined): boolean {
  return userRole === 'member' || userRole === 'mod' || userRole === 'admin'
}

export function canAccessAdmin(userRole: UserRole | null | undefined): boolean {
  return isAdmin(userRole)
}

export function canAccessUserApp(userRole: UserRole | null | undefined): boolean {
  return isMember(userRole)
}

export function canAccessPublic(userRole: UserRole | null | undefined): boolean {
  // Public space is accessible to everyone (including unauthenticated users)
  return true
}

/**
 * Get redirect path based on user role
 */
export function getRedirectPath(userRole: UserRole | null | undefined, isAuthenticated: boolean): string {
  if (!isAuthenticated) {
    return '/login'
  }

  // If user has no profile yet, redirect to app (default for new users)
  // Profile will be created by database trigger
  if (!userRole) {
    return '/app/dashboard'
  }

  if (isAdmin(userRole)) {
    return '/admin/dashboard'
  }

  if (isMember(userRole)) {
    return '/app/dashboard'
  }

  // Default fallback
  return '/app/dashboard'
}

