/**
 * Model Context Protocol (MCP) Service
 * Integriert Context 7 MCP für aktuellen Kontext
 */

const mcpServerUrl = import.meta.env.VITE_MCP_SERVER_URL || 'http://localhost:3001'

export interface MCPContext {
  timestamp: string
  context: string
  sources?: string[]
}

/**
 * Ruft aktuellen Kontext vom MCP-Server ab
 */
export async function getMCPContext(query?: string): Promise<string | null> {
  try {
    const response = await fetch(`${mcpServerUrl}/context`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    })

    if (!response.ok) {
      console.warn('MCP Server nicht erreichbar oder Fehler')
      return null
    }

    const data: MCPContext = await response.json()
    return data.context || null
  } catch (error) {
    console.warn('MCP Server Fehler:', error)
    return null
  }
}

/**
 * Prüft ob MCP-Server verfügbar ist
 */
export async function checkMCPServer(): Promise<boolean> {
  try {
    const response = await fetch(`${mcpServerUrl}/health`, {
      method: 'GET',
    })
    return response.ok
  } catch (error) {
    return false
  }
}

