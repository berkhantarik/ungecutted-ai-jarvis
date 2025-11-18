import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../services/supabase'
import { getStreamingChatCompletion } from '../../services/openai'
import { getAgentResponse } from '../../services/agent'
import { getMCPContext } from '../../services/mcp'
import JarvisOrb from '../../components/JarvisOrb'
import JarvisChatExpanded from '../../components/JarvisChatExpanded'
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
  const [isExpanded, setIsExpanded] = useState(false)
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
    // Auto-expand if there are messages or if loading
    if (messages.length > 0 || loading) {
      // Optional: We could auto-expand here, but let's keep it manual for the "Orb experience"
      // unless it's a fresh conversation with history
      if (messages.length > 0 && !isExpanded) {
        // setIsExpanded(true) // Uncomment to auto-expand on load
      }
    }
  }, [messages])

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
    // Ensure chat is expanded when sending
    if (!isExpanded) setIsExpanded(true)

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
      <div className="min-h-[calc(100vh-4rem)] flex flex-col">
        {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}
        
        {/* Main Content Area - Centered */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          
          {/* State 1: The Orb (Collapsed) */}
          {!isExpanded && (
            <JarvisOrb 
              isActive={!!conversationId} 
              isSpeaking={loading} 
              onClick={() => setIsExpanded(true)} 
            />
          )}

          {/* State 2: Expanded Chat */}
          {isExpanded && (
            <JarvisChatExpanded
              messages={messages}
              onSendMessage={handleSendMessage}
              loading={loading}
              onCollapse={() => setIsExpanded(false)}
              agentMode={agentMode}
              onAgentModeToggle={setAgentMode}
            />
          )}

        </div>
      </div>
    </Layout>
  )
}
