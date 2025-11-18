import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getAchievements, getUserAchievements, checkAchievements } from '../../services/achievements'
import type { Achievement, UserAchievement } from '../../services/achievements'
import Layout from '../../components/Layout'

export default function AchievementsPage() {
  const { user } = useAuth()
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([])
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      loadAchievements()
    }
  }, [user])

  const loadAchievements = async () => {
    if (!user?.id) return

    setLoading(true)
    const [achievements, unlocked] = await Promise.all([
      getAchievements(),
      getUserAchievements(user.id),
    ])
    setAllAchievements(achievements)
    setUserAchievements(unlocked)
    setLoading(false)

    // Check for new achievements
    const newlyUnlocked = await checkAchievements(user.id)
    if (newlyUnlocked.length > 0) {
      await loadAchievements()
    }
  }

  const unlockedIds = new Set(userAchievements.map((ua) => ua.achievement_id))

  const achievementsByCategory = allAchievements.reduce(
    (acc, achievement) => {
      if (!acc[achievement.category]) {
        acc[achievement.category] = []
      }
      acc[achievement.category].push(achievement)
      return acc
    },
    {} as Record<string, Achievement[]>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Lädt...</div>
      </div>
    )
  }

  return (
    <Layout space="app">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">Achievements</h1>

        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-sm text-slate-600 mb-1">Fortschritt</div>
          <div className="text-3xl font-bold text-slate-900">
            {userAchievements.length} / {allAchievements.length}
          </div>
        </div>

        {Object.entries(achievementsByCategory).map(([category, achievements]) => (
          <div key={category} className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 capitalize">{category}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {achievements.map((achievement) => {
                const isUnlocked = unlockedIds.has(achievement.id)

                return (
                  <div
                    key={achievement.id}
                    className={`rounded-3xl border p-6 shadow-sm ${
                      isUnlocked
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-slate-200 bg-white opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {isUnlocked ? (
                        <span className="text-2xl">🏆</span>
                      ) : (
                        <span className="text-2xl opacity-50">🔒</span>
                      )}
                      <h3 className="font-semibold text-slate-900">{achievement.name}</h3>
                    </div>
                    {achievement.description && (
                      <p className="text-sm text-slate-600 mb-2">{achievement.description}</p>
                    )}
                    <div className="text-xs text-slate-500">{achievement.points} Punkte</div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}

