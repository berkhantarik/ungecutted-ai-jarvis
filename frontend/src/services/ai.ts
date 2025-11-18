import { supabase } from './supabase'
import { getChatCompletion, getStreamingChatCompletion } from './openai'
import type { Message } from '../types'

/**
 * AI Service - Handles AI sessions and messages for both admin and member bots
 */

export interface AISession {
  id: string
  user_id: string
  bot_type: 'admin' | 'member'
  title?: string
  created_at: string
  updated_at: string
}

export interface AIMessage {
  id: string
  session_id: string
  user_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  metadata?: any
  created_at: string
}

export interface AIProfile {
  id: string
  bot_type: 'admin' | 'member'
  system_prompt: string
  model: string
  temperature: number
  max_tokens: number
  tools_enabled: boolean
  rag_enabled: boolean
  created_at: string
  updated_at: string
}

/**
 * Get AI profile for bot type
 */
export async function getAIProfile(botType: 'admin' | 'member'): Promise<AIProfile | null> {
  const { data, error } = await supabase
    .from('ai_profiles')
    .select('*')
    .eq('bot_type', botType)
    .single()

  if (error) {
    console.error('Error fetching AI profile:', error)
    return null
  }

  return data as AIProfile
}

/**
 * Get user's AI sessions
 */
export async function getAISessions(
  userId: string,
  botType: 'admin' | 'member'
): Promise<AISession[]> {
  const { data, error } = await supabase
    .from('ai_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('bot_type', botType)
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching AI sessions:', error)
    return []
  }

  return (data || []) as AISession[]
}

/**
 * Create a new AI session
 */
export async function createAISession(
  userId: string,
  botType: 'admin' | 'member',
  title?: string
): Promise<AISession | null> {
  const { data, error } = await supabase
    .from('ai_sessions')
    .insert({
      user_id: userId,
      bot_type: botType,
      title,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating AI session:', error)
    return null
  }

  return data as AISession
}

/**
 * Get messages for a session
 */
export async function getAIMessages(sessionId: string): Promise<AIMessage[]> {
  const { data, error } = await supabase
    .from('ai_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching AI messages:', error)
    return []
  }

  return (data || []) as AIMessage[]
}

/**
 * Send message to AI (Member Bot - no tools)
 */
export async function sendAIMessage(
  sessionId: string,
  userId: string,
  content: string,
  botType: 'admin' | 'member' = 'member',
  onChunk?: (chunk: string) => void
): Promise<AIMessage | null> {
  // Get AI profile
  const profile = await getAIProfile(botType)
  if (!profile) {
    console.error('AI profile not found')
    return null
  }

  // Get existing messages
  const existingMessages = await getAIMessages(sessionId)

  // Save user message
  const { data: _userMessage, error: userError } = await supabase
    .from('ai_messages')
    .insert({
      session_id: sessionId,
      user_id: userId,
      role: 'user',
      content,
    })
    .select()
    .single()

  if (userError) {
    console.error('Error saving user message:', userError)
    return null
  }

  // Prepare messages for OpenAI
  const messages: Message[] = [
    {
      id: 'system',
      role: 'system',
      content: profile.system_prompt,
    },
    ...existingMessages.map((msg) => ({
      id: msg.id,
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
      created_at: msg.created_at,
    })),
    {
      id: _userMessage?.id || 'temp',
      role: 'user' as const,
      content,
      created_at: new Date().toISOString(),
    },
  ]

  // Get AI response
  let aiResponse: string
  if (onChunk) {
    aiResponse = await getStreamingChatCompletion(
      messages,
      undefined,
      onChunk
    )
  } else {
    aiResponse = await getChatCompletion(messages)
  }

  // Save assistant message
  const { data: assistantMessage, error: assistantError } = await supabase
    .from('ai_messages')
    .insert({
      session_id: sessionId,
      user_id: userId,
      role: 'assistant',
      content: aiResponse,
    })
    .select()
    .single()

  if (assistantError) {
    console.error('Error saving assistant message:', assistantError)
    return null
  }

  // Update session updated_at
  await supabase
    .from('ai_sessions')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', sessionId)

  return assistantMessage as AIMessage
}

/**
 * Delete AI session
 */
export async function deleteAISession(sessionId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('ai_sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting AI session:', error)
    return false
  }

  return true
}

