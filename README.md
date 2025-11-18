# Personal AI Assistant

Ein moderner, persönlicher KI-Assistent mit Login, Datenbank, MCP-Integration und Agent-Funktionen.

## Features

- 🔐 **User Authentication** - Login und Registrierung mit Supabase
- 💬 **Chat-Interface** - Modernes Chat-Interface mit Streaming-Antworten
- 🤖 **AI-Integration** - OpenAI GPT-4 Integration
- 🛠️ **Agent-Modus** - Agent kann Aufgaben erledigen mit Tools
- 📊 **Datenbank** - Gespräche werden in Supabase gespeichert
- 🔗 **MCP-Integration** - Model Context Protocol für aktuellen Kontext
- 🎨 **Modernes Design** - Dunkles Theme mit Tailwind CSS

## Technologie-Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Datenbank + Authentication)
- **KI**: OpenAI API (GPT-4)
- **MCP**: Model Context Protocol (Context 7)

## Installation

### Voraussetzungen

- Node.js 18+ und npm
- Supabase Account (kostenlos)
- OpenAI API Key

### 1. Dependencies installieren

```bash
# Frontend
cd frontend
npm install

# Backend (optional, für MCP Server)
cd ../backend
npm install
```

### 2. Umgebungsvariablen einrichten

Erstelle eine `.env` Datei im `frontend` Ordner (kopiere von `.env.example`):

```env
# Supabase Configuration
VITE_SUPABASE_URL=deine_supabase_url
VITE_SUPABASE_ANON_KEY=dein_supabase_anon_key

# OpenAI Configuration
VITE_OPENAI_API_KEY=dein_openai_api_key

# Context7 MCP Configuration
VITE_CONTEXT7_API_URL=https://context7.com/api/v1
VITE_CONTEXT7_API_KEY=dein_context7_api_key
```

**Wichtig:** Kopiere `.env.example` zu `.env` und trage deine echten Werte ein.

### 3. Supabase Setup

1. Erstelle ein Projekt auf [supabase.com](https://supabase.com)
2. Kopiere die URL und den Anon Key in die `.env` Datei
3. Führe das SQL-Schema aus:
   - Gehe zu SQL Editor in Supabase
   - Kopiere den Inhalt von `database/schema.sql`
   - Führe es aus

### 4. Context7 MCP Setup

**Context7 für Cursor AI:**
- Context7 MCP läuft direkt in Cursor über `@upstash/context7-mcp`
- Konfiguration in `~/.cursor/mcp.json` (siehe Context7 Dokumentation)
- API-Key in die Konfiguration eintragen

**Context7 für Frontend:**
- API-Key in `.env` Datei eintragen (`VITE_CONTEXT7_API_KEY`)
- Frontend nutzt Context7 API direkt für Dokumentation und Code-Beispiele

### 5. Frontend starten

```bash
cd frontend
npm run dev
```

Die App läuft dann auf `http://localhost:5173`

## Verwendung

### Login/Registrierung

1. Öffne die App im Browser
2. Registriere dich mit einer E-Mail-Adresse
3. Logge dich ein

### Chat

- Stelle Fragen oder beginne ein Gespräch
- Antworten werden in Echtzeit gestreamt
- Gespräche werden automatisch gespeichert

### Agent-Modus

- Aktiviere den Agent-Modus mit dem Toggle im Header
- Im Agent-Modus kann der Assistent Tools verwenden:
  - Code-Generierung
  - Web-Suche
  - Berechnungen

### Dashboard

- Sieh dir deine letzten Gespräche an
- Öffne gespeicherte Gespräche

## Projektstruktur

```
agent-projekt/
├── frontend/
│   ├── src/
│   │   ├── components/     # React-Komponenten
│   │   ├── pages/          # Seiten (Login, Chat, Dashboard)
│   │   ├── services/       # API-Services (Supabase, OpenAI, MCP)
│   │   ├── hooks/          # Custom React Hooks
│   │   └── types/          # TypeScript-Typen
│   └── package.json
├── backend/                # MCP Server
├── database/               # SQL-Schema
└── README.md
```

## Entwicklung

### Frontend Development

```bash
cd frontend
npm run dev
```

### Build für Produktion

```bash
cd frontend
npm run build
```

### Linting

```bash
cd frontend
npm run lint
```

## Fehlerbehebung

### "Supabase URL oder Anon Key fehlt"

- Prüfe die `.env` Datei
- Stelle sicher, dass die Variablen mit `VITE_` beginnen

### "OpenAI API Key ist nicht konfiguriert"

- Füge `VITE_OPENAI_API_KEY` zur `.env` Datei hinzu
- Erstelle einen API Key auf [platform.openai.com](https://platform.openai.com/api-keys)

### "Context7 API Key ist nicht konfiguriert"

- Füge `VITE_CONTEXT7_API_KEY` zur `.env` Datei hinzu
- Hole deinen API-Key aus deinem Context7 Account
- Frontend nutzt Context7 API direkt, kein separater Server nötig

## Lizenz

Dieses Projekt ist für den persönlichen Gebrauch erstellt.

## Hinweise

- Die OpenAI API verursacht Kosten (je nach Nutzung)
- Supabase hat ein kostenloses Kontingent
- MCP Server ist optional, funktioniert aber ohne ihn auch

