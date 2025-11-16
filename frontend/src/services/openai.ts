import OpenAI from 'openai'
import { Message } from '../types'

const apiKey = import.meta.env.VITE_OPENAI_API_KEY || ''

if (!apiKey) {
  console.warn('OpenAI API Key fehlt. Bitte .env Datei prüfen.')
}

const openai = apiKey
  ? new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true, // Nur für Entwicklung, in Produktion sollte API über Backend laufen
    })
  : null

export async function getChatCompletion(
  messages: Message[],
  context?: string
): Promise<string> {
  if (!openai) {
    throw new Error('OpenAI API Key ist nicht konfiguriert')
  }

  try {
    // Formatiere Nachrichten für OpenAI
    const formattedMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = messages.map(
      (msg) => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      })
    )

    // Füge System-Prompt hinzu
    const systemMessage: OpenAI.Chat.Completions.ChatCompletionMessageParam = {
      role: 'system',
      content: `Du bist ein hilfreicher AI-Assistent. Du hilfst dem Nutzer in vielen Lebensbereichen.
${context ? `\n\nAktueller Kontext: ${context}` : ''}
Antworte immer auf Deutsch, es sei denn, der Nutzer fragt explizit auf einer anderen Sprache.`,
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [systemMessage, ...formattedMessages],
      temperature: 0.7,
      max_tokens: 2000,
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('Keine Antwort von OpenAI erhalten')
    }

    return content
  } catch (error: any) {
    console.error('OpenAI API Fehler:', error)
    throw new Error(error.message || 'Fehler bei der OpenAI API')
  }
}

export async function getStreamingChatCompletion(
  messages: Message[],
  context?: string,
  onChunk?: (chunk: string) => void
): Promise<string> {
  if (!openai) {
    throw new Error('OpenAI API Key ist nicht konfiguriert')
  }

  try {
    const formattedMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = messages.map(
      (msg) => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      })
    )

    const systemMessage: OpenAI.Chat.Completions.ChatCompletionMessageParam = {
      role: 'system',
      content: `Du bist ein hilfreicher AI-Assistent. Du hilfst dem Nutzer in vielen Lebensbereichen.
${context ? `\n\nAktueller Kontext: ${context}` : ''}
Antworte immer auf Deutsch, es sei denn, der Nutzer fragt explizit auf einer anderen Sprache.`,
    }

    const stream = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [systemMessage, ...formattedMessages],
      temperature: 0.7,
      max_tokens: 2000,
      stream: true,
    })

    let fullContent = ''

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        fullContent += content
        onChunk?.(content)
      }
    }

    return fullContent
  } catch (error: any) {
    console.error('OpenAI API Fehler:', error)
    throw new Error(error.message || 'Fehler bei der OpenAI API')
  }
}

