import { supabase } from './supabase'

/**
 * Content Service - Handles courses, modules, lessons, and progress
 */

export interface Course {
  id: string
  title: string
  description?: string
  thumbnail_url?: string
  order_index: number
  is_published: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface Module {
  id: string
  course_id: string
  title: string
  description?: string
  order_index: number
  estimated_duration_minutes?: number
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Lesson {
  id: string
  module_id: string
  title: string
  content?: string
  content_type: 'text' | 'video' | 'quiz' | 'interactive'
  video_url?: string
  order_index: number
  estimated_duration_minutes?: number
  created_at: string
  updated_at: string
}

export interface LessonProgress {
  id: string
  user_id: string
  lesson_id: string
  status: 'not_started' | 'in_progress' | 'completed'
  progress_percentage: number
  completed_at?: string
  time_spent_minutes: number
  created_at: string
  updated_at: string
}

/**
 * Get all published courses
 */
export async function getCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('is_published', true)
    .order('order_index', { ascending: true })

  if (error) {
    console.error('Error fetching courses:', error)
    return []
  }

  return (data || []) as Course[]
}

/**
 * Get course by ID
 */
export async function getCourse(courseId: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .eq('is_published', true)
    .single()

  if (error) {
    console.error('Error fetching course:', error)
    return null
  }

  return data as Course
}

/**
 * Get modules for a course
 */
export async function getModules(courseId: string): Promise<Module[]> {
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .eq('course_id', courseId)
    .eq('is_published', true)
    .order('order_index', { ascending: true })

  if (error) {
    console.error('Error fetching modules:', error)
    return []
  }

  return (data || []) as Module[]
}

/**
 * Get module by ID
 */
export async function getModule(moduleId: string): Promise<Module | null> {
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .eq('id', moduleId)
    .eq('is_published', true)
    .single()

  if (error) {
    console.error('Error fetching module:', error)
    return null
  }

  return data as Module
}

/**
 * Get lessons for a module
 */
export async function getLessons(moduleId: string): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('module_id', moduleId)
    .order('order_index', { ascending: true })

  if (error) {
    console.error('Error fetching lessons:', error)
    return []
  }

  return (data || []) as Lesson[]
}

/**
 * Get lesson by ID
 */
export async function getLesson(lessonId: string): Promise<Lesson | null> {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .single()

  if (error) {
    console.error('Error fetching lesson:', error)
    return null
  }

  return data as Lesson
}

/**
 * Get user's progress for a lesson
 */
export async function getLessonProgress(
  userId: string,
  lessonId: string
): Promise<LessonProgress | null> {
  const { data, error } = await supabase
    .from('lesson_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // No progress found
      return null
    }
    console.error('Error fetching lesson progress:', error)
    return null
  }

  return data as LessonProgress
}

/**
 * Update lesson progress
 */
export async function updateLessonProgress(
  userId: string,
  lessonId: string,
  progress: Partial<LessonProgress>
): Promise<LessonProgress | null> {
  // Check if progress exists
  const existing = await getLessonProgress(userId, lessonId)

  if (existing) {
    // Update existing progress
    const { data, error } = await supabase
      .from('lesson_progress')
      .update(progress)
      .eq('id', existing.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating lesson progress:', error)
      return null
    }

    return data as LessonProgress
  } else {
    // Create new progress
    const { data, error } = await supabase
      .from('lesson_progress')
      .insert({
        user_id: userId,
        lesson_id: lessonId,
        ...progress,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating lesson progress:', error)
      return null
    }

    return data as LessonProgress
  }
}

/**
 * Mark lesson as completed
 */
export async function completeLesson(
  userId: string,
  lessonId: string
): Promise<LessonProgress | null> {
  return updateLessonProgress(userId, lessonId, {
    status: 'completed',
    progress_percentage: 100,
    completed_at: new Date().toISOString(),
  })
}

/**
 * Get all user progress
 */
export async function getUserProgress(userId: string): Promise<LessonProgress[]> {
  const { data, error } = await supabase
    .from('lesson_progress')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching user progress:', error)
    return []
  }

  return (data || []) as LessonProgress[]
}

