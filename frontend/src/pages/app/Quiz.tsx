import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getQuizByLesson, submitQuizAttempt } from '../../services/quiz'
import type { Quiz, QuizQuestion } from '../../services/quiz'

export default function QuizPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (lessonId) {
      loadQuiz()
    }
  }, [lessonId])

  const loadQuiz = async () => {
    if (!lessonId) return

    setLoading(true)
    const data = await getQuizByLesson(lessonId)
    setQuiz(data)
    setLoading(false)
  }

  const handleSubmit = async () => {
    if (!user?.id || !quiz || !lessonId) return

    const attempt = await submitQuizAttempt(user.id, quiz.id, answers)
    if (attempt) {
      setResult({
        score: attempt.score,
        passed: attempt.passed,
      })
      setSubmitted(true)
    }
  }

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Lädt...</div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Kein Quiz gefunden</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">{quiz.title}</h1>

        {submitted && result ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm text-center">
            <div className="text-4xl mb-4">{result.passed ? '🎉' : '😔'}</div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              {result.passed ? 'Bestanden!' : 'Nicht bestanden'}
            </h2>
            <p className="text-lg text-slate-600 mb-6">Deine Punktzahl: {result.score}%</p>
            <p className="text-sm text-slate-500 mb-6">
              Mindestpunktzahl: {quiz.passing_score}%
            </p>
            <button
              onClick={() => navigate(-1)}
              className="rounded-full bg-slate-900 px-6 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
            >
              Zurück
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {quiz.questions.map((question: QuizQuestion, index: number) => (
              <div
                key={question.id || index}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-semibold text-slate-900 mb-4">
                  {index + 1}. {question.question}
                </h3>

                {question.type === 'multiple_choice' && question.options ? (
                  <div className="space-y-2">
                    {question.options.map((option, optIndex) => (
                      <label
                        key={optIndex}
                        className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={question.id || `q${index}`}
                          value={optIndex}
                          checked={answers[question.id || `q${index}`] === optIndex}
                          onChange={() => handleAnswerChange(question.id || `q${index}`, optIndex)}
                          className="text-slate-900"
                        />
                        <span className="text-sm text-slate-700">{option}</span>
                      </label>
                    ))}
                  </div>
                ) : question.type === 'true_false' ? (
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="radio"
                        name={question.id || `q${index}`}
                        value="true"
                        checked={answers[question.id || `q${index}`] === true}
                        onChange={() => handleAnswerChange(question.id || `q${index}`, true)}
                        className="text-slate-900"
                      />
                      <span className="text-sm text-slate-700">Wahr</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="radio"
                        name={question.id || `q${index}`}
                        value="false"
                        checked={answers[question.id || `q${index}`] === false}
                        onChange={() => handleAnswerChange(question.id || `q${index}`, false)}
                        className="text-slate-900"
                      />
                      <span className="text-sm text-slate-700">Falsch</span>
                    </label>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={answers[question.id || `q${index}`] || ''}
                    onChange={(e) => handleAnswerChange(question.id || `q${index}`, e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
                    placeholder="Deine Antwort..."
                  />
                )}
              </div>
            ))}

            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length !== quiz.questions.length}
              className="w-full rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Quiz abschließen
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

