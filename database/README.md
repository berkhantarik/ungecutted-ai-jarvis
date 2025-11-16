# Datenbank-Setup für Supabase

## Anleitung

1. Gehe zu deinem Supabase-Projekt: https://supabase.com/dashboard
2. Öffne den **SQL Editor** (im linken Menü)
3. Kopiere den Inhalt von `schema.sql`
4. Füge ihn in den SQL Editor ein
5. Klicke auf **Run** oder drücke `Cmd/Ctrl + Enter`

## Tabellen

### conversations
- Speichert alle Gespräche eines Users
- Enthält: id, user_id, title, created_at, updated_at

### messages
- Speichert alle Nachrichten in einem Gespräch
- Enthält: id, conversation_id, user_id, role, content, created_at

## Row Level Security (RLS)

Alle Tabellen haben RLS aktiviert, sodass:
- User können nur ihre eigenen Daten sehen
- User können nur ihre eigenen Daten erstellen/bearbeiten/löschen

## Nach dem Setup

Nachdem du das Schema erstellt hast, sollte die App funktionieren!

