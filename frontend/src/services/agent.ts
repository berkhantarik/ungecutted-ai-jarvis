import OpenAI from 'openai'
import { Message } from '../types'

const apiKey = import.meta.env.VITE_OPENAI_API_KEY || ''

const openai = apiKey
  ? new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true,
    })
  : null

export interface AgentTool {
  name: string
  description: string
  parameters: {
    type: string
    properties: Record<string, any>
    required: string[]
  }
}

export interface AgentTask {
  id: string
  description: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  result?: string
}

// Verfügbare Tools für den Agent
export const agentTools: AgentTool[] = [
  {
    name: 'code_generation',
    description: 'Generiert Code basierend auf einer Beschreibung',
    parameters: {
      type: 'object',
      properties: {
        language: {
          type: 'string',
          description: 'Die Programmiersprache (z.B. python, javascript, typescript)',
        },
        description: {
          type: 'string',
          description: 'Beschreibung des gewünschten Codes',
        },
      },
      required: ['language', 'description'],
    },
  },
  {
    name: 'web_search',
    description: 'Sucht im Internet nach Informationen',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Die Suchanfrage',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'calculate',
    description: 'Führt Berechnungen durch',
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'Der mathematische Ausdruck zum Berechnen',
        },
      },
      required: ['expression'],
    },
  },
]

// Tool-Funktionen
export async function executeTool(toolName: string, args: any): Promise<string> {
  switch (toolName) {
    case 'code_generation':
      return generateCode(args.language, args.description)
    case 'web_search':
      return performWebSearch(args.query)
    case 'calculate':
      return performCalculation(args.expression)
    default:
      return `Unbekanntes Tool: ${toolName}`
  }
}

async function generateCode(language: string, description: string): Promise<string> {
  // Simuliere Code-Generierung (könnte später mit einer echten Code-Generierungs-API erweitert werden)
  return `Hier ist der generierte ${language} Code für: ${description}\n\n[Code würde hier generiert werden]`
}

async function performWebSearch(query: string): Promise<string> {
  // Simuliere Web-Suche (könnte später mit einer echten Search-API erweitert werden)
  return `Suchergebnisse für "${query}":\n\n[Suchresultate würden hier angezeigt werden]`
}

async function performCalculation(expression: string): Promise<string> {
  try {
    // Sicherheitsprüfung: Nur mathematische Ausdrücke erlauben
    const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '')
    const result = Function(`"use strict"; return (${sanitized})`)()
    return `Ergebnis: ${result}`
  } catch (error) {
    return `Fehler bei der Berechnung: ${error}`
  }
}

// Agent mit Tool-Unterstützung
export async function getAgentResponse(
  messages: Message[],
  context?: string
): Promise<{ content: string; toolCalls?: any[] }> {
  if (!openai) {
    throw new Error('OpenAI API Key ist nicht konfiguriert')
  }

  const formattedMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = messages.map(
    (msg) => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    })
  )

  const systemMessage: OpenAI.Chat.Completions.ChatCompletionMessageParam = {
    role: 'system',
    content: `Du bist ein intelligenter AI-Agent, der Aufgaben erledigen kann.
Du hast Zugriff auf verschiedene Tools:
${agentTools.map((tool) => `- ${tool.name}: ${tool.description}`).join('\n')}

Wenn der Nutzer eine Aufgabe stellt, die ein Tool erfordert, verwende die Funktionen.
Antworte immer auf Deutsch, es sei denn, der Nutzer fragt explizit auf einer anderen Sprache.
${context ? `\n\nAktueller Kontext: ${context}` : ''}`,
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [systemMessage, ...formattedMessages],
    tools: agentTools.map((tool) => ({
      type: 'function' as const,
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    })),
    tool_choice: 'auto',
    temperature: 0.7,
    max_tokens: 2000,
  })

  const message = response.choices[0]?.message

  // Prüfe ob Tools aufgerufen wurden
  if (message?.tool_calls && message.tool_calls.length > 0) {
    const toolCalls = message.tool_calls
    const toolResults: string[] = []

    for (const toolCall of toolCalls) {
      const toolName = toolCall.function.name
      const args = JSON.parse(toolCall.function.arguments || '{}')
      const result = await executeTool(toolName, args)
      toolResults.push(`${toolName}: ${result}`)
    }

    // Zweiter API-Call mit Tool-Ergebnissen
    const followUpMessages = [
      ...formattedMessages,
      message,
      {
        role: 'assistant' as const,
        content: `Tool-Ergebnisse:\n${toolResults.join('\n\n')}`,
      },
    ]

    const followUpResponse = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [systemMessage, ...followUpMessages],
      temperature: 0.7,
      max_tokens: 2000,
    })

    return {
      content: followUpResponse.choices[0]?.message?.content || 'Keine Antwort erhalten',
      toolCalls: toolCalls,
    }
  }

  return {
    content: message?.content || 'Keine Antwort erhalten',
  }
}

