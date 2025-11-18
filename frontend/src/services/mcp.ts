/**
 * Context7 MCP Service
 * Integriert Context7 API für aktuellen Kontext und Dokumentation
 */

const context7ApiUrl = import.meta.env.VITE_CONTEXT7_API_URL || 'https://context7.com/api/v1'
const context7ApiKey = import.meta.env.VITE_CONTEXT7_API_KEY || ''

export interface MCPContext {
  timestamp: string
  context: string
  sources?: string[]
  documentation?: string[]
}

/**
 * Ruft aktuellen Kontext von Context7 API ab
 * Nutzt Context7 für aktuelle Dokumentationen und Code-Beispiele
 * 
 * WICHTIG: Context7 MCP läuft primär über @upstash/context7-mcp in Cursor.
 * Diese Funktion versucht eine REST API zu nutzen, falls verfügbar.
 * Falls die API nicht verfügbar ist, wird ein Basis-Kontext zurückgegeben.
 */
export async function getMCPContext(query?: string): Promise<string | null> {
  if (!context7ApiKey) {
    console.debug('[Context7] API Key nicht konfiguriert - Context7 wird nicht genutzt')
    return null
  }

  try {
    // Versuche Context7 API zu nutzen
    const response = await fetch(`${context7ApiUrl}/context`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${context7ApiKey}`,
      },
      body: JSON.stringify({ 
        query,
        include_docs: true,
      }),
    })

    if (!response.ok) {
      // API existiert möglicherweise nicht oder hat andere Endpunkte
      // Das ist OK - Context7 MCP läuft primär in Cursor, nicht als REST API
      console.debug(`[Context7] API nicht verfügbar (Status: ${response.status}) - nutze Fallback`)
      return getFallbackContext(query)
    }

    const data = await response.json()
    
    // Formatiere Context für AI
    let context = ''
    if (data.documentation && Array.isArray(data.documentation)) {
      context += 'Aktuelle Dokumentation:\n'
      context += data.documentation.map((doc: any) => 
        `- ${doc.title || doc.name}: ${doc.content || doc.description}`
      ).join('\n')
    }
    
    if (data.code_examples && Array.isArray(data.code_examples)) {
      context += '\n\nCode-Beispiele:\n'
      context += data.code_examples.map((example: any) => 
        `\`\`\`${example.language || 'typescript'}\n${example.code}\n\`\`\``
      ).join('\n\n')
    }
    
    if (data.context) {
      context += `\n\nKontext: ${data.context}`
    }

    if (context) {
      console.debug('[Context7] Context erfolgreich geladen')
      return context
    }

    // Keine Daten erhalten - nutze Fallback
    return getFallbackContext(query)
  } catch (error) {
    // Network-Fehler oder API existiert nicht
    console.debug('[Context7] API nicht erreichbar - nutze Fallback:', error)
    return getFallbackContext(query)
  }
}

/**
 * Fallback-Kontext wenn Context7 API nicht verfügbar ist
 * Context7 MCP läuft primär in Cursor, nicht als REST API
 */
function getFallbackContext(query?: string): string | null {
  if (!query) return null
  
  // Basis-Kontext für AI - hilft trotzdem bei der Antwort
  return `User-Anfrage: ${query}\nAktueller Zeitpunkt: ${new Date().toISOString()}\n\nHinweis: Für aktuelle Dokumentationen nutze Context7 MCP in Cursor AI.`
}

/**
 * Prüft ob Context7 API verfügbar ist
 * 
 * WICHTIG: Context7 MCP läuft primär in Cursor über @upstash/context7-mcp.
 * Diese Funktion prüft nur, ob eine REST API verfügbar ist (optional).
 */
export async function checkMCPServer(): Promise<boolean> {
  if (!context7ApiKey) {
    return false
  }

  try {
    const response = await fetch(`${context7ApiUrl}/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${context7ApiKey}`,
      },
    })
    const isAvailable = response.ok
    console.debug(`[Context7] API Health Check: ${isAvailable ? 'verfügbar' : 'nicht verfügbar'}`)
    return isAvailable
  } catch (error) {
    console.debug('[Context7] API Health Check fehlgeschlagen:', error)
    return false
  }
}

/**
 * Holt spezifische Dokumentation von Context7
 * 
 * WICHTIG: Diese Funktion versucht eine REST API zu nutzen.
 * Falls nicht verfügbar, nutze Context7 MCP direkt in Cursor.
 */
export async function getDocumentation(library: string, version?: string): Promise<string | null> {
  if (!context7ApiKey) {
    return null
  }

  try {
    const response = await fetch(`${context7ApiUrl}/docs/${library}${version ? `/${version}` : ''}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${context7ApiKey}`,
      },
    })

    if (!response.ok) {
      console.debug(`[Context7] Dokumentation für ${library} nicht verfügbar`)
      return null
    }

    const data = await response.json()
    return data.content || null
  } catch (error) {
    console.debug('[Context7] Fehler beim Laden der Dokumentation:', error)
    return null
  }
}
