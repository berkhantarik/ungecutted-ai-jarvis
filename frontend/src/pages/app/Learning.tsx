import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getCourses, getModules, getLessons, getLessonProgress, completeLesson } from '../../services/content'
import type { Course, Module, Lesson, LessonProgress } from '../../services/content'
import Layout from '../../components/Layout'

export default function LearningPage() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [selectedModule, setSelectedModule] = useState<Module | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCourses()
  }, [])

  useEffect(() => {
    if (selectedCourse) {
      loadModules(selectedCourse.id)
    }
  }, [selectedCourse])

  useEffect(() => {
    if (selectedModule) {
      loadLessons(selectedModule.id)
      loadProgress(selectedModule.id)
    }
  }, [selectedModule, user])

  const loadCourses = async () => {
    setLoading(true)
    const data = await getCourses()
    setCourses(data)
    setLoading(false)
  }

  const loadModules = async (courseId: string) => {
    const data = await getModules(courseId)
    setModules(data)
  }

  const loadLessons = async (moduleId: string) => {
    const data = await getLessons(moduleId)
    setLessons(data)
  }

  const loadProgress = async (moduleId: string) => {
    if (!user?.id) return

    const lessons = await getLessons(moduleId)
    const progressMap: Record<string, LessonProgress> = {}

    for (const lesson of lessons) {
      const lessonProgress = await getLessonProgress(user.id, lesson.id)
      if (lessonProgress) {
        progressMap[lesson.id] = lessonProgress
      }
    }

    setProgress(progressMap)
  }

  const handleCompleteLesson = async (lessonId: string) => {
    if (!user?.id) return

    const result = await completeLesson(user.id, lessonId)
    if (result) {
      setProgress((prev) => ({
        ...prev,
        [lessonId]: result,
      }))
    }
  }

  if (loading) {
    return (
      <Layout space="app">
        <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 flex items-center justify-center">
          <div className="text-sm text-slate-500">Lädt...</div>
      </div>
      </Layout>
    )
  }

  return (
    <Layout space="app">
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mb-8">Lernmodule</h1>

        {!selectedCourse ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <button
                key={course.id}
                onClick={() => setSelectedCourse(course)}
                  className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 text-left shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-lg transition-all hover:scale-[1.01]"
                >
                  <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-900/5 blur-2xl" />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{course.title}</h3>
                {course.description && (
                      <p className="text-sm text-slate-600">{course.description}</p>
                )}
                  </div>
              </button>
            ))}
          </div>
        ) : !selectedModule ? (
            <div>
            <button
              onClick={() => setSelectedCourse(null)}
                className="mb-6 text-sm text-slate-600 hover:text-slate-900 transition-colors"
            >
              ← Zurück zu Kursen
            </button>
              <h2 className="text-xl font-semibold text-slate-900 mb-6">{selectedCourse.title}</h2>
              <div className="grid gap-4 md:grid-cols-2">
              {modules.map((module) => (
                <button
                  key={module.id}
                  onClick={() => setSelectedModule(module)}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 text-left shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-lg transition-all hover:scale-[1.01]"
                  >
                    <div className="pointer-events-none absolute inset-0">
                      <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-900/5 blur-2xl" />
                    </div>
                    <div className="relative z-10">
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">{module.title}</h3>
                  {module.description && (
                        <p className="text-sm text-slate-600 mb-3">{module.description}</p>
                  )}
                  {module.difficulty && (
                        <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                      {module.difficulty}
                    </span>
                  )}
                    </div>
                </button>
              ))}
            </div>
          </div>
        ) : !selectedLesson ? (
            <div>
            <button
              onClick={() => setSelectedModule(null)}
                className="mb-6 text-sm text-slate-600 hover:text-slate-900 transition-colors"
            >
              ← Zurück zu Modulen
            </button>
              <h2 className="text-xl font-semibold text-slate-900 mb-6">{selectedModule.title}</h2>
              <div className="space-y-3">
              {lessons.map((lesson) => {
                const lessonProgress = progress[lesson.id]
                const isCompleted = lessonProgress?.status === 'completed'

                return (
                  <div
                    key={lesson.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-xl p-4 shadow-sm hover:shadow-md hover:bg-slate-50/50 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      {isCompleted ? (
                          <span className="text-emerald-500 text-lg">✓</span>
                      ) : (
                          <span className="text-slate-400 text-lg">○</span>
                      )}
                      <button
                        onClick={() => setSelectedLesson(lesson)}
                        className="text-left"
                      >
                        <h3 className="font-medium text-slate-900">{lesson.title}</h3>
                        <p className="text-sm text-slate-600">{lesson.content_type}</p>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
            <div>
            <button
              onClick={() => setSelectedLesson(null)}
                className="mb-6 text-sm text-slate-600 hover:text-slate-900 transition-colors"
            >
              ← Zurück zu Lektionen
            </button>
              <h2 className="text-xl font-semibold text-slate-900 mb-6">{selectedLesson.title}</h2>
              <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)]">
              {selectedLesson.content && (
                  <div className="prose prose-slate max-w-none mb-6">
                    <pre className="whitespace-pre-wrap text-sm text-slate-700">{selectedLesson.content}</pre>
                </div>
              )}
              {selectedLesson.video_url && (
                  <div className="mb-6">
                    <video src={selectedLesson.video_url} controls className="w-full rounded-xl shadow-sm" />
                </div>
              )}
              <button
                onClick={() => handleCompleteLesson(selectedLesson.id)}
                  className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors shadow-sm hover:shadow-md"
              >
                Als abgeschlossen markieren
              </button>
            </div>
          </div>
        )}
        </div>
      </div>
    </Layout>
  )
}
