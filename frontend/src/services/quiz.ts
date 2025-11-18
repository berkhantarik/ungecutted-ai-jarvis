import { supabase } from './supabase'

/**
 * Quiz Service
 */

export interface Quiz {
  id: string
  lesson_id: string
  title: string
  questions: QuizQuestion[]
  passing_score: number
  created_at: string
}

export interface QuizQuestion {
  id: string
  question: string
  type: 'multiple_choice' | 'true_false' | 'text'
  options?: string[]
  correct_answer: string | number
  points: number
}

export interface QuizAttempt {
  id: string
  user_id: string
  quiz_id: string
  score: number
  passed: boolean
  answers: Record<string, any>
  completed_at: string
}

/**
 * Get quiz by lesson ID
 */
export async function getQuizByLesson(lessonId: string): Promise<Quiz | null> {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('lesson_id', lessonId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    console.error('Error fetching quiz:', error)
    return null
  }

  return {
    ...data,
    questions: Array.isArray(data.questions) ? data.questions : [],
  } as Quiz
}

/**
 * Submit quiz attempt
 */
export async function submitQuizAttempt(
  userId: string,
  quizId: string,
  answers: Record<string, any>
): Promise<QuizAttempt | null> {
  const quiz = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', quizId)
    .single()

  if (quiz.error || !quiz.data) {
    console.error('Error fetching quiz:', quiz.error)
    return null
  }

  const questions = Array.isArray(quiz.data.questions) ? quiz.data.questions : []
  let score = 0
  let totalPoints = 0

  questions.forEach((q: any) => {
    totalPoints += q.points || 1
    if (answers[q.id] === q.correct_answer) {
      score += q.points || 1
    }
  })

  const percentage = (score / totalPoints) * 100
  const passed = percentage >= (quiz.data.passing_score || 70)

  const { data, error } = await supabase
    .from('quiz_attempts')
    .insert({
      user_id: userId,
      quiz_id: quizId,
      score: Math.round(percentage),
      passed,
      answers,
    })
    .select()
    .single()

  if (error) {
    console.error('Error submitting quiz attempt:', error)
    return null
  }

  return data as QuizAttempt
}

/**
 * Get user quiz attempts
 */
export async function getUserQuizAttempts(userId: string): Promise<QuizAttempt[]> {
  const { data, error } = await supabase
    .from('quiz_attempts')
    .select('*')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })

  if (error) {
    console.error('Error fetching quiz attempts:', error)
    return []
  }

  return (data || []) as QuizAttempt[]
}

