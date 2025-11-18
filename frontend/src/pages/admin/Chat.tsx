import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../services/supabase'
import { getStreamingChatCompletion } from '../../services/openai'
import { getAgentResponse } from '../../services/agent'
import { getMCPContext } from '../../services/mcp'
import ChatMessage from '../../components/ChatMessage'
import ChatInput from '../../components/ChatInput'
import AgentModeToggle from '../../components/AgentModeToggle'
import ErrorMessage from '../../components/ErrorMessage'
import Layout from '../../components/Layout'
import { Message } from '../../types'

export default function AdminChatPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [agentMode, setAgentMode] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return
    
    const convId = searchParams.get('conversation')
    if (convId) {
      setConversationId(convId)
      loadConversation(convId)
    } else {
      createNewConversation()
    }
  }, [searchParams, user])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const createNewConversation = async () => {
    if (!user) return
    
    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({ user_id: user.id })
        .select()
        .single()

      if (error) throw error
      setConversationId(data.id)
      navigate(`/admin/chat?conversation=${data.id}`, { replace: true })
    } catch (error) {
      console.error('Fehler beim Erstellen der Konversation:', error)
      setError('Konnte Konversation nicht erstellen')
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
      setError('Konnte Konversation nicht laden')
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!user || !conversationId || loading) return

    setLoading(true)
    setError(null)

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])

    try {
      // Save user message
      const { error: saveError } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          user_id: user.id,
          role: 'user',
          content,
        })

      if (saveError) throw saveError

      let assistantResponse = ''

        const previousMessages = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }))

      if (agentMode) {
        // Agent mode with tools and Context7
        const context = await getMCPContext(content)
        const agentResult = await getAgentResponse(
          [...previousMessages, { role: 'user' as const, content }],
          context || undefined
        )
        assistantResponse = agentResult.content || ''
      } else {
        // Regular chat mode with Context7 context
        const context = await getMCPContext(content)
        assistantResponse = await getStreamingChatCompletion(
          [...previousMessages, { role: 'user' as const, content }],
          context || undefined,
          (chunk: string) => {
            setMessages((prev) => {
              const lastMessage = prev[prev.length - 1]
              if (lastMessage?.role === 'assistant') {
                return [...prev.slice(0, -1), { ...lastMessage, content: lastMessage.content + chunk }]
              }
              return [...prev, { id: crypto.randomUUID(), role: 'assistant' as const, content: chunk, created_at: new Date().toISOString() }]
            })
          }
        )
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: assistantResponse,
        created_at: new Date().toISOString(),
      }

      // Update or add assistant message
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1]
        if (lastMessage?.role === 'assistant') {
          return [...prev.slice(0, -1), assistantMessage]
        }
        return [...prev, assistantMessage]
      })

      // Save assistant message
      await supabase.from('messages').insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: 'assistant',
        content: assistantResponse,
      })
    } catch (error: any) {
      console.error('Fehler beim Senden der Nachricht:', error)
      setError(error.message || 'Fehler beim Senden der Nachricht')
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <Layout space="admin">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center text-slate-600">Bitte einloggen</div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout space="admin">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 shadow-sm">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
              Jarvis • Online
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-500 bg-clip-text text-transparent">
                Admin AI Assistant
              </span>
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              Dein persönlicher AI-Assistent für Projektmanagement, Planung und Analyse. Agent-Modus für Tools & Aktionen.
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-end gap-2">
            <AgentModeToggle enabled={agentMode} onToggle={setAgentMode} />
            <div className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] text-slate-600">
              {agentMode ? 'Agent‑Modus: Tools aktiv' : 'Chat‑Modus: Nur Konversation'}
            </div>
          </div>
        </div>

        {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

        {/* Chat Surface */}
        <div className="flex flex-col rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[500px] max-h-[calc(100vh-300px)]">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="text-4xl mb-4">🤖</div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    Starte eine Unterhaltung mit Jarvis
                  </h3>
                  <p className="text-sm text-slate-600">
                    Stelle Fragen, plane Episoden oder lass dir die nächsten Schritte vorschlagen.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-slate-500">
                    <div className="h-2 w-2 rounded-full bg-slate-400 animate-pulse" />
                    <span className="text-sm">Jarvis denkt nach...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-200 bg-slate-50 p-4">
            <ChatInput
              onSend={handleSendMessage}
              disabled={loading}
              placeholder={agentMode ? 'Frage stellen (Agent-Modus aktiv)...' : 'Frage stellen...'}
            />
          </div>
        </div>
      </div>
    </Layout>
  )
}

