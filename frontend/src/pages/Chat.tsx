import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { getStreamingChatCompletion } from '../services/openai'
import { getAgentResponse } from '../services/agent'
import { getMCPContext } from '../services/mcp'
import ChatMessage from '../components/ChatMessage'
import ChatInput from '../components/ChatInput'
import AgentModeToggle from '../components/AgentModeToggle'
import ErrorMessage from '../components/ErrorMessage'
import { Message } from '../types'

interface ChatProps {
  user: any
}

export default function Chat({ user }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [agentMode, setAgentMode] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const convId = searchParams.get('conversation')
    if (convId) {
      setConversationId(convId)
      loadConversation(convId)
    } else {
      createNewConversation()
    }
  }, [searchParams])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const createNewConversation = async () => {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({ user_id: user.id })
        .select()
        .single()

      if (error) throw error
      setConversationId(data.id)
    } catch (error) {
      console.error('Fehler beim Erstellen der Konversation:', error)
    }
  }

  const loadConversation = async (convId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('Fehler beim Laden der Konversation:', error)
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!conversationId) return

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setLoading(true)

    try {
      // Speichere User-Nachricht
      const { data: savedUserMessage, error: userError } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          user_id: user.id,
          role: 'user',
          content,
        })
        .select()
        .single()

      if (userError) throw userError

      // Ersetze temporäre Nachricht mit gespeicherter
      setMessages((prev) =>
        prev.map((msg) => (msg.id === userMessage.id ? savedUserMessage : msg))
      )

      // Erstelle temporäre Assistant-Nachricht für Streaming
      const assistantMessageId = `temp-assistant-${Date.now()}`
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        created_at: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      // Hole MCP Context
      const mcpContext = await getMCPContext(content)

      // Rufe OpenAI API auf (mit oder ohne Agent-Modus)
      let fullResponse = ''
      try {
        if (agentMode) {
          // Agent-Modus: Kann Tools verwenden
          const agentResponse = await getAgentResponse(
            [...messages, savedUserMessage],
            mcpContext || undefined
          )
          fullResponse = agentResponse.content
          
          // Update UI mit vollständiger Antwort
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: fullResponse }
                : msg
            )
          )
        } else {
          // Normaler Chat-Modus: Streaming
          const response = await getStreamingChatCompletion(
            [...messages, savedUserMessage],
            mcpContext || undefined,
            (chunk) => {
              fullResponse += chunk
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: fullResponse }
                    : msg
                )
              )
            }
          )
          fullResponse = response
        }

        // Speichere vollständige Assistant-Nachricht
        const { data: savedAssistantMessage, error: assistantError } = await supabase
          .from('messages')
          .insert({
            conversation_id: conversationId,
            user_id: user.id,
            role: 'assistant',
            content: fullResponse,
          })
          .select()
          .single()

        if (assistantError) throw assistantError

        setMessages((prev) =>
          prev.map((msg) => (msg.id === assistantMessageId ? savedAssistantMessage : msg))
        )
      } catch (openaiError: any) {
        // Entferne temporäre Nachricht bei Fehler
        setMessages((prev) => prev.filter((msg) => msg.id !== assistantMessageId))
        const errorMessage = openaiError.message || 'Fehler bei der OpenAI API'
        setError(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (error: any) {
      console.error('Fehler beim Senden der Nachricht:', error)
      setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id))
      setError(error.message || 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-white via-slate-50 to-slate-950 text-slate-950">
      {/* Hintergrund-Effekte */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r border-slate-200/80 bg-white/80 backdrop-blur-2xl">
          <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-200/80">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-slate-50 shadow-[0_0_30px_rgba(15,23,42,0.35)]">
              <span className="text-lg font-semibold tracking-tight">UA</span>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Ungecutted
              </div>
              <div className="text-sm font-semibold text-slate-900">
                AI Control Center
              </div>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-slate-900 hover:text-slate-50"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800/80 text-xs">
                ☰
              </span>
              <span>Mission Overview</span>
              <span className="ml-auto text-[10px] uppercase tracking-wide text-slate-400 group-hover:text-slate-100">
                Dashboard
              </span>
            </button>
            <button
              onClick={() => navigate('/chat')}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-50 bg-slate-900 shadow-[0_18px_40px_rgba(15,23,42,0.6)]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/50 text-xs">
                ✦
              </span>
              <span>Jarvis Console</span>
              <span className="ml-auto text-[10px] uppercase tracking-wide text-slate-200">
                Jarvis
              </span>
            </button>
            <div className="mt-4 space-y-1 px-1">
              <div className="text-[10px] font-medium uppercase tracking-[0.25em] text-slate-500">
                Upcoming
              </div>
              <div className="text-xs text-slate-500">
                Projekt‑Spaces, Episoden‑Boards und Task‑View fügen wir später hinzu.
              </div>
            </div>
          </nav>

          <div className="border-t border-slate-200/80 px-4 py-4">
            <div className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-slate-50">
                {user.email?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="flex-1">
                <div className="truncate text-xs font-medium text-slate-800">
                  {user.email}
                </div>
                <div className="text-[10px] text-emerald-500">
                  Connected • Operator
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="text-[11px] text-slate-400 hover:text-red-500 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col md:flex-row">
          {/* Chat Column */}
          <section className="flex-1 flex flex-col px-4 py-4 sm:px-8 sm:py-6">
            {/* Top Bar */}
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-xl">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
                  Ungecutted Jarvis • Online
                </div>
                <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight">
                  <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-300 bg-clip-text text-transparent drop-shadow-[0_6px_16px_rgba(15,23,42,0.35)]">
                    Personal AI Mission Control
                  </span>
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-xl">
                  Stelle Fragen, plane Episoden oder lass dir die nächsten Schritte für dein Projekt vorschlagen – Jarvis denkt mit.
                </p>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-2">
                <AgentModeToggle enabled={agentMode} onToggle={setAgentMode} />
                <div className="rounded-full border border-slate-700/70 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-400 backdrop-blur-xl">
                  {agentMode ? 'Agent‑Modus: Tools & Aktionen aktiv' : 'Chat‑Modus: Nur Konversation'}
                </div>
              </div>
            </div>

            {/* Chat Surface */}
            <div className="flex-1 flex flex-col rounded-3xl border border-slate-800/80 bg-slate-950/70 shadow-[0_30px_80px_rgba(15,23,42,0.95)] backdrop-blur-2xl overflow-hidden">
              <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
                <div className="mx-auto max-w-3xl">
                  {error && (
                    <ErrorMessage message={error} onDismiss={() => setError(null)} />
                  )}
                  {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="text-center text-slate-400">
                        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900/80 shadow-[0_0_40px_rgba(15,23,42,1)]">
                          <span className="text-2xl">✦</span>
                        </div>
                        <h2 className="text-lg sm:text-xl font-semibold mb-1 text-slate-50">
                          Willkommen in der Ungecutted AI Console
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                          Erzähl Jarvis, woran du arbeitest – Podcast, Content, Planung – und lass dir konkrete nächste Schritte geben.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {messages.map((message) => (
                        <ChatMessage key={message.id} message={message} />
                      ))}
                      {loading && (
                        <div className="flex justify-start mb-4">
                          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 px-5 py-3 shadow-[0_0_30px_rgba(15,23,42,0.9)]">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-1.5 rounded-full bg-primary-400 animate-bounce" />
                              <div
                                className="h-1.5 w-1.5 rounded-full bg-primary-400 animate-bounce"
                                style={{ animationDelay: '0.15s' }}
                              />
                              <div
                                className="h-1.5 w-1.5 rounded-full bg-primary-400 animate-bounce"
                                style={{ animationDelay: '0.3s' }}
                              />
                              <span className="ml-2 text-xs text-slate-400">
                                Jarvis denkt nach...
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </>
                  )}
                </div>
              </div>

              {/* Chat Input */}
              <div className="border-t border-slate-800/80 bg-slate-950/90">
                <ChatInput onSend={handleSendMessage} disabled={loading} />
              </div>
            </div>
          </section>

          {/* Context Panel */}
          <aside className="hidden lg:flex w-80 xl:w-96 flex-col border-l border-slate-800/80 bg-slate-950/70 backdrop-blur-2xl px-4 py-6 gap-4">
            <div className="rounded-3xl border border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-slate-900/90 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.95)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                  Live Kontext
                </span>
                <span className="text-[10px] rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-300 border border-emerald-500/40">
                  MCP • Context 7
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Jarvis nutzt Kontext wie Zeit, Projekt‑Status und deine letzten Nachrichten, um Antworten auf dein aktuelles Ziel zu optimieren.
              </p>
              <div className="mt-3 space-y-1.5 text-[11px] text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Lokale Zeit</span>
                  <span className="text-slate-200">
                    {new Date().toLocaleTimeString('de-DE', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Modus</span>
                  <span className="text-slate-200">
                    {agentMode ? 'Agent mit Tools' : 'Reiner Chat'}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-200">
                  Nächste Schritte
                </span>
                <span className="text-[10px] text-slate-500">Preview</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-primary-400" />
                  <span>
                    Erzähle Jarvis kurz, was dein aktuelles Projekt ist (z. B. „neue Folge Ungecutted AI über …“), damit er dir strukturierte Vorschläge geben kann.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>
                    Nutze den Agent‑Modus für Aufgaben wie Outline, Show Notes, Fragen oder To‑Do‑Listen – Jarvis kann dann passende Aktionen ausführen.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  <span>
                    Später verbinden wir hier Episoden, Tasks und Notizen, damit Jarvis dein komplettes Projekt‑Gedächtnis hat.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-auto rounded-3xl border border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-slate-950 to-slate-900/90 p-4 text-xs text-slate-300">
              <div className="mb-2 text-[11px] font-medium text-slate-200">
                Build Status
              </div>
              <ul className="space-y-1.5">
                <li className="flex items-center justify-between">
                  <span>Supabase Backend</span>
                  <span className="text-emerald-400">Online</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>MCP • Context Server</span>
                  <span className="text-emerald-400">Bereit</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Ungecutted UI v1</span>
                  <span className="text-primary-300">Active</span>
                </li>
              </ul>
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}

