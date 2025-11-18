import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import {
  getAISessions,
  createAISession,
  getAIMessages,
  sendAIMessage,
} from '../../services/ai'
import type { AISession, AIMessage } from '../../services/ai'
import Layout from '../../components/Layout'

export default function UserChatbotPage() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<AISession[]>([])
  const [selectedSession, setSelectedSession] = useState<AISession | null>(null)
  const [messages, setMessages] = useState<AIMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.id) {
      loadSessions()
    }
  }, [user])

  useEffect(() => {
    if (selectedSession) {
      loadMessages(selectedSession.id)
    }
  }, [selectedSession])

  const loadSessions = async () => {
    if (!user?.id) return
    const data = await getAISessions(user.id, 'member')
    setSessions(data)
    if (data.length > 0 && !selectedSession) {
      setSelectedSession(data[0])
    }
  }

  const loadMessages = async (sessionId: string) => {
    const data = await getAIMessages(sessionId)
    setMessages(data)
  }

  const handleCreateSession = async () => {
    if (!user?.id) return
    const session = await createAISession(user.id, 'member', 'Neue Unterhaltung')
    if (session) {
      setSessions((prev) => [session, ...prev])
      setSelectedSession(session)
    }
  }

  const handleSendMessage = async () => {
    if (!user?.id || !selectedSession || !input.trim() || loading) return

    setLoading(true)
    const userMessage: AIMessage = {
      id: 'temp',
      session_id: selectedSession.id,
      user_id: user.id,
      role: 'user',
      content: input,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMessage])
    setInput('')

    const response = await sendAIMessage(selectedSession.id, user.id, input, 'member')
    if (response) {
      setMessages((prev) => [...prev, response])
    }

    setLoading(false)
  }

  return (
    <Layout space="app">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Community Chatbot</h1>
          <button
            onClick={handleCreateSession}
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Neue Unterhaltung
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-[250px_1fr]">
          <div className="space-y-2">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => setSelectedSession(session)}
                className={`w-full rounded-2xl border p-3 text-left text-sm transition-colors ${
                  selectedSession?.id === session.id
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                }`}
              >
                {session.title || 'Unbenannte Unterhaltung'}
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            {selectedSession ? (
              <>
                <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                          message.role === 'user'
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-900'
                        }`}
                      >
                        <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 rounded-2xl px-4 py-2">
                        <div className="text-sm text-slate-600">Denkt nach...</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
                    placeholder="Frage stellen..."
                    disabled={loading}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none disabled:opacity-50"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={loading || !input.trim()}
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Senden
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center text-slate-600 py-12">
                Wähle eine Unterhaltung oder erstelle eine neue
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

