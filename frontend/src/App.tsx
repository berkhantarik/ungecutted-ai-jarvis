import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import { getRedirectPath } from './utils/roleGuard'

// Public Pages
import Login from './pages/Login'
import Register from './pages/Register'

// Admin Pages (existing - will be moved to admin folder)
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'

// Placeholder Pages (will be created)
import LandingPage from './pages/public/Landing'
import EpisodesPage from './pages/public/Episodes'
import PricingPage from './pages/public/Pricing'
import UserDashboard from './pages/app/Dashboard'
import LearningPage from './pages/app/Learning'
import CommunityPage from './pages/app/Community'
import UserChatbotPage from './pages/app/Chatbot'
import ProfilePage from './pages/app/Profile'
import AdminDashboard from './pages/admin/Dashboard'
import UserManagementPage from './pages/admin/UserManagement'
import ContentManagementPage from './pages/admin/ContentManagement'
import ModerationPage from './pages/admin/Moderation'
import AIConfigPage from './pages/admin/AIConfig'
import AnalyticsPage from './pages/admin/Analytics'
import AdminChatPage from './pages/admin/Chat'
import AchievementsPage from './pages/app/Achievements'
import QuizPage from './pages/app/Quiz'
import CheckoutPage from './pages/app/Checkout'

function AppRoutes() {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  // Don't block public routes - show them immediately
  // Only show loading for protected routes
  const isPublicRoute = location.pathname === '/' || 
                        location.pathname === '/episodes' || 
                        location.pathname === '/pricing' ||
                        location.pathname === '/login' ||
                        location.pathname === '/register'

  // For public routes, show immediately even if loading
  // For protected routes, wait for auth
  if (loading && !isPublicRoute) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-white text-xl">Lädt...</div>
      </div>
    )
  }

  return (
      <Routes>
      {/* ============================================================================
          PUBLIC SPACE - Accessible to everyone
          ============================================================================ */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/episodes" element={<EpisodesPage />} />
      <Route path="/pricing" element={<PricingPage />} />
        <Route
          path="/login"
          element={
            user && !loading ? (
              <Navigate to={getRedirectPath(profile?.role, !!user)} replace />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/register"
          element={
            user && !loading ? (
              <Navigate to={getRedirectPath(profile?.role, !!user)} replace />
            ) : (
              <Register />
            )
          }
        />

      {/* ============================================================================
          USER-APP SPACE - Accessible to members (member, mod, admin)
          ============================================================================ */}
      <Route
        path="/app"
        element={
          <ProtectedRoute requireMember>
            <Navigate to="/app/dashboard" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/dashboard"
        element={
          <ProtectedRoute requireMember>
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/learning"
        element={
          <ProtectedRoute requireMember>
            <LearningPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/community"
        element={
          <ProtectedRoute requireMember>
            <CommunityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/chatbot"
        element={
          <ProtectedRoute requireMember>
            <UserChatbotPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/profile"
        element={
          <ProtectedRoute requireMember>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/achievements"
        element={
          <ProtectedRoute requireMember>
            <AchievementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/quiz/:lessonId"
        element={
          <ProtectedRoute requireMember>
            <QuizPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/checkout/:planId"
        element={
          <ProtectedRoute requireMember>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />

      {/* ============================================================================
          ADMIN SPACE - Accessible only to admins
          ============================================================================ */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <Navigate to="/admin/dashboard" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute requireAdmin>
            <UserManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/content"
        element={
          <ProtectedRoute requireAdmin>
            <ContentManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/moderation"
        element={
          <ProtectedRoute requireAdmin>
            <ModerationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/ai"
        element={
          <ProtectedRoute requireAdmin>
            <AIConfigPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute requireAdmin>
            <AnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/chat"
        element={
          <ProtectedRoute requireAdmin>
            <AdminChatPage />
          </ProtectedRoute>
        }
      />
      {/* Legacy routes - redirect to admin */}
        <Route
          path="/dashboard"
        element={
          <ProtectedRoute requireAdmin>
            <Dashboard user={user} />
          </ProtectedRoute>
        }
        />
        <Route
          path="/chat"
        element={
          <ProtectedRoute requireAdmin>
            <Chat user={user} />
          </ProtectedRoute>
        }
        />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  )
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  )
}

export default App

