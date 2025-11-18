import { supabase } from './supabase'

/**
 * Achievements Service
 */

export interface Achievement {
  id: string
  name: string
  description?: string
  icon_url?: string
  category: 'learning' | 'community' | 'chatbot' | 'special'
  condition_type?: string
  condition_value?: number
  points: number
  created_at: string
}

export interface UserAchievement {
  id: string
  user_id: string
  achievement_id: string
  unlocked_at: string
}

/**
 * Get all achievements
 */
export async function getAchievements(): Promise<Achievement[]> {
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .order('points', { ascending: false })

  if (error) {
    console.error('Error fetching achievements:', error)
    return []
  }

  return (data || []) as Achievement[]
}

/**
 * Get user achievements
 */
export async function getUserAchievements(userId: string): Promise<UserAchievement[]> {
  const { data, error } = await supabase
    .from('user_achievements')
    .select('*')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false })

  if (error) {
    console.error('Error fetching user achievements:', error)
    return []
  }

  return (data || []) as UserAchievement[]
}

/**
 * Check and unlock achievements for user
 */
export async function checkAchievements(userId: string): Promise<Achievement[]> {
  const achievements = await getAchievements()
  const userAchievements = await getUserAchievements(userId)
  const unlockedIds = new Set(userAchievements.map((ua) => ua.achievement_id))

  const newlyUnlocked: Achievement[] = []

  for (const achievement of achievements) {
    if (unlockedIds.has(achievement.id)) continue

    let shouldUnlock = false

    if (achievement.condition_type === 'modules_completed') {
      const { count } = await supabase
        .from('lesson_progress')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'completed')

      shouldUnlock = (count || 0) >= (achievement.condition_value || 0)
    } else if (achievement.condition_type === 'messages_sent') {
      const { count } = await supabase
        .from('community_messages')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)

      shouldUnlock = (count || 0) >= (achievement.condition_value || 0)
    }

    if (shouldUnlock) {
      await supabase.from('user_achievements').insert({
        user_id: userId,
        achievement_id: achievement.id,
      })
      newlyUnlocked.push(achievement)
    }
  }

  return newlyUnlocked
}

