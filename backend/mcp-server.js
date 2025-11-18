/**
 * MCP Server (Model Context Protocol) - LEGACY / ARCHIVED
 * 
 * ⚠️ DIESER SERVER IST DEPRECATED
 * 
 * Context7 MCP wird jetzt direkt über die Context7 API genutzt:
 * - Cursor nutzt Context7 MCP lokal via @upstash/context7-mcp
 * - Frontend nutzt Context7 API direkt (https://context7.com/api/v1)
 * 
 * Dieser Express-Server wird nicht mehr benötigt und kann entfernt werden.
 * 
 * Wenn du ihn doch nutzen willst:
 * - npm install im backend Ordner
 * - node mcp-server.js
 */

const express = require('express')
const cors = require('cors')
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'Legacy MCP Server', 
    version: '1.0.0',
    note: 'This server is deprecated. Use Context7 API directly.'
  })
})

// Context Endpoint - DEPRECATED
app.post('/context', async (req, res) => {
  try {
    const { query } = req.body

    // ⚠️ LEGACY IMPLEMENTATION - Use Context7 API instead
    const context = {
      timestamp: new Date().toISOString(),
      context: `⚠️ DEPRECATED: Use Context7 API directly instead of this server.
Aktueller Kontext (${new Date().toLocaleString('de-DE')}):
- Datum: ${new Date().toLocaleDateString('de-DE')}
- Uhrzeit: ${new Date().toLocaleTimeString('de-DE')}
${query ? `- User-Anfrage: ${query}` : ''}
- Legacy MCP Server ist aktiv (sollte durch Context7 API ersetzt werden)`,
      sources: ['legacy-mcp-server'],
      deprecated: true,
    }

    res.json(context)
  } catch (error) {
    console.error('MCP Server Fehler:', error)
    res.status(500).json({ error: 'Interner Serverfehler' })
  }
})

// Start Server (nur für Legacy-Support)
if (require.main === module) {
app.listen(PORT, () => {
    console.log(`⚠️  Legacy MCP Server läuft auf http://localhost:${PORT}`)
    console.log('⚠️  Dieser Server ist deprecated. Nutze Context7 API direkt.')
})
}

module.exports = app
