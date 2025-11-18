import { useState, useEffect } from 'react'
import { getCourses, getModules, getLessons } from '../../services/content'
import type { Course, Module, Lesson } from '../../services/content'
import { supabase } from '../../services/supabase'
import Layout from '../../components/Layout'

export default function ContentManagementPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [selectedModule, setSelectedModule] = useState<Module | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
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
    }
  }, [selectedModule])

  const loadCourses = async () => {
    setLoading(true)
    const data = await getCourses()
    // Also load unpublished courses for admin
    const { data: allData } = await supabase
      .from('courses')
      .select('*')
      .order('order_index', { ascending: true })
    setCourses((allData || []) as Course[])
    setLoading(false)
  }

  const loadModules = async (courseId: string) => {
    const { data } = await supabase
      .from('modules')
      .select('*')
      .eq('course_id', courseId)
      .order('order_index', { ascending: true })
    setModules((data || []) as Module[])
  }

  const loadLessons = async (moduleId: string) => {
    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('module_id', moduleId)
      .order('order_index', { ascending: true })
    setLessons((data || []) as Lesson[])
  }

  const handleTogglePublish = async (type: 'course' | 'module', id: string, currentStatus: boolean) => {
    const table = type === 'course' ? 'courses' : 'modules'
    const { error } = await supabase
      .from(table)
      .update({ is_published: !currentStatus })
      .eq('id', id)

    if (!error) {
      if (type === 'course') {
        await loadCourses()
      } else {
        await loadModules(selectedCourse!.id)
      }
    }
  }

  return (
    <Layout space="admin">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">Content Management</h1>

        {!selectedCourse ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900">Kurse</h2>
              <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
                Neuer Kurs
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-slate-900">{course.title}</h3>
                    <button
                      onClick={() => handleTogglePublish('course', course.id, course.is_published)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        course.is_published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {course.is_published ? 'Veröffentlicht' : 'Entwurf'}
                    </button>
                  </div>
                  {course.description && (
                    <p className="text-sm text-slate-600 mb-4">{course.description}</p>
                  )}
                  <button
                    onClick={() => setSelectedCourse(course)}
                    className="text-sm text-slate-600 hover:text-slate-900"
                  >
                    Verwalten →
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : !selectedModule ? (
          <div>
            <button
              onClick={() => setSelectedCourse(null)}
              className="mb-4 text-sm text-slate-600 hover:text-slate-900"
            >
              ← Zurück zu Kursen
            </button>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900">{selectedCourse.title}</h2>
              <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
                Neues Modul
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {modules.map((module) => (
                <div
                  key={module.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-slate-900">{module.title}</h3>
                    <button
                      onClick={() => handleTogglePublish('module', module.id, module.is_published)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        module.is_published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {module.is_published ? 'Veröffentlicht' : 'Entwurf'}
                    </button>
                  </div>
                  <button
                    onClick={() => setSelectedModule(module)}
                    className="text-sm text-slate-600 hover:text-slate-900"
                  >
                    Verwalten →
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <button
              onClick={() => setSelectedModule(null)}
              className="mb-4 text-sm text-slate-600 hover:text-slate-900"
            >
              ← Zurück zu Modulen
            </button>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">{selectedModule.title}</h2>
            <div className="space-y-2">
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div>
                    <h3 className="font-medium text-slate-900">{lesson.title}</h3>
                    <p className="text-sm text-slate-600">{lesson.content_type}</p>
                  </div>
                  <button className="text-sm text-slate-600 hover:text-slate-900">Bearbeiten</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

