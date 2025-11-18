# Context7 MCP Integration

## Überblick

Context7 ist integriert auf zwei Ebenen:
1. **Cursor AI** - Context7 MCP läuft direkt in Cursor für bessere Code-Generierung
2. **Frontend** - Context7 API wird direkt vom Frontend genutzt für Dokumentation und Code-Beispiele

## 1. Context7 für Cursor AI

### Konfiguration

Die MCP-Konfiguration befindet sich in:
- **Mac:** `~/.cursor/mcp.json`
- **Windows:** `%APPDATA%\Cursor\User\globalStorage\mcp.json`

### Aktuelle Konfiguration

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp", "--api-key", "DEIN_API_KEY"]
    }
  }
}
```

### Setup

1. **API-Key holen:**
   - Gehe zu [context7.com](https://context7.com)
   - Logge dich ein oder erstelle einen Account
   - Kopiere deinen API-Key (Format: `ctx7sk-...`)

2. **Konfiguration anpassen:**
   - Öffne `~/.cursor/mcp.json`
   - Ersetze `DEIN_API_KEY` durch deinen echten API-Key
   - Speichere die Datei

3. **Cursor neu starten:**
   - Cursor komplett schließen
   - Neu starten
   - Context7 sollte jetzt als MCP-Server verfügbar sein

### Testen

- Stelle mir Fragen zu aktueller Dokumentation
- Ich sollte jetzt aktuelle, versionsspezifische Code-Beispiele geben
- Context7 erscheint in Cursor's MCP-Menü

## 2. Context7 für Frontend

### Environment-Variablen

Erstelle/aktualisiere `frontend/.env`:

```env
# Context7 MCP Configuration
VITE_CONTEXT7_API_URL=https://context7.com/api/v1
VITE_CONTEXT7_API_KEY=dein_context7_api_key
```

### Integration

Das Frontend nutzt Context7 API über `frontend/src/services/mcp.ts`:

- `getMCPContext(query)` - Holt aktuellen Kontext von Context7
- `checkMCPServer()` - Prüft ob Context7 verfügbar ist
- `getDocumentation(library, version)` - Holt spezifische Dokumentation

### Nutzung im Chat/Agent

Context7 wird automatisch genutzt in:
- **Admin Chat** (`/admin/chat`) - Agent-Modus und Chat-Modus
- **Public Chat** (`/chat`) - Agent-Modus und Chat-Modus

Der Context wird als zusätzliche Information an OpenAI übergeben, damit die AI:
- Aktuelle Dokumentationen nutzen kann
- Versionsspezifische Code-Beispiele generiert
- Best Practices aktuell hält

## API-Endpunkte

### Context Endpoint

```typescript
POST https://context7.com/api/v1/context
Authorization: Bearer {API_KEY}
Content-Type: application/json

{
  "query": "User-Anfrage",
  "include_docs": true
}
```

**Response:**
```json
{
  "context": "Aktueller Kontext",
  "documentation": [...],
  "code_examples": [...]
}
```

### Health Check

```typescript
GET https://context7.com/api/v1/health
Authorization: Bearer {API_KEY}
```

## Troubleshooting

### "Context7 API Key nicht konfiguriert"

- Prüfe `frontend/.env` Datei
- Stelle sicher, dass `VITE_CONTEXT7_API_KEY` gesetzt ist
- Frontend neu starten nach Änderungen

### "Context7 API nicht erreichbar"

- Prüfe Internet-Verbindung
- Prüfe ob API-Key korrekt ist
- Prüfe ob API-Key noch gültig ist

### "Context7 MCP nicht in Cursor"

- Cursor komplett neu starten
- Prüfe `~/.cursor/mcp.json` Syntax
- Prüfe ob API-Key korrekt ist
- Schau in Cursor's Output-Logs nach Fehlern

## Alte MCP-Server Konfiguration

Der alte Express-Server (`backend/mcp-server.js`) ist jetzt **deprecated** und wird nicht mehr benötigt. Er kann entfernt werden, ist aber als Legacy-Code noch vorhanden für Fallback.

## Zusammenfassung

- **Cursor:** Context7 MCP läuft lokal via `@upstash/context7-mcp`
- **Frontend:** Context7 API wird direkt genutzt (`https://context7.com/api/v1`)
- **Beide:** Nutzen den gleichen API-Key aus deinem Context7 Account
- **Vorteil:** Aktuelle Dokumentationen und Code-Beispiele in Echtzeit

