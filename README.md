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

Erstelle eine `.env` Datei im `frontend` Ordner:

```env
VITE_SUPABASE_URL=deine_supabase_url
VITE_SUPABASE_ANON_KEY=dein_supabase_anon_key
VITE_OPENAI_API_KEY=dein_openai_api_key
VITE_MCP_SERVER_URL=http://localhost:3001
```

### 3. Supabase Setup

1. Erstelle ein Projekt auf [supabase.com](https://supabase.com)
2. Kopiere die URL und den Anon Key in die `.env` Datei
3. Führe das SQL-Schema aus:
   - Gehe zu SQL Editor in Supabase
   - Kopiere den Inhalt von `database/schema.sql`
   - Führe es aus

### 4. MCP Server starten (optional)

```bash
cd backend
npm start
```

Der MCP Server läuft dann auf `http://localhost:3001`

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

### "MCP Server nicht erreichbar"

- Starte den MCP Server: `cd backend && npm start`
- Oder setze `VITE_MCP_SERVER_URL` in der `.env` Datei

## Lizenz

Dieses Projekt ist für den persönlichen Gebrauch erstellt.

## Hinweise

- Die OpenAI API verursacht Kosten (je nach Nutzung)
- Supabase hat ein kostenloses Kontingent
- MCP Server ist optional, funktioniert aber ohne ihn auch

