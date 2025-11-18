# Komplettes Datenbank-Schema - Ungecutted AI Platform

## Übersicht

Dieses Schema enthält alle 22 Tabellen für die vollständige SaaS-Plattform:

### Core Tables (3)
- `user_profiles` - User-Profile mit Rollen und Subscriptions
- `subscription_plans` - Subscription-Pläne (Free, Pro, VIP)
- `subscriptions` - User-Subscriptions mit Stripe-Integration

### Content/Learning Tables (6)
- `courses` - Kurs-Container
- `modules` - Module innerhalb von Kursen
- `lessons` - Einzelne Lektionen (Text, Video, Quiz, Interactive)
- `lesson_progress` - User-Fortschritt pro Lektion
- `quizzes` - Quiz-Definitionen
- `quiz_attempts` - Quiz-Versuche der User

### Community Tables (4)
- `community_channels` - Chat-Channels
- `community_threads` - Threads innerhalb von Channels
- `community_messages` - Nachrichten in Threads
- `message_reactions` - Reactions auf Nachrichten

### AI/Chatbot Tables (3)
- `ai_sessions` - Bot-Sessions (admin/member)
- `ai_messages` - Bot-Nachrichten
- `ai_profiles` - Bot-Konfiguration (System-Prompts, Modelle)

### Podcast Tables (2)
- `podcast_episodes` - Episoden mit Transkripten
- `episode_module_links` - Verknüpfung Episoden ↔ Module

### Gamification Tables (2)
- `achievements` - Achievement-Definitionen
- `user_achievements` - User-Achievements

### Admin/Moderation Tables (2)
- `audit_logs` - Audit-Logs für Admin-Aktionen
- `content_flags` - Content-Moderation Flags

## Installation

1. Gehe zu deinem Supabase-Projekt: https://supabase.com/dashboard
2. Öffne den **SQL Editor** (im linken Menü)
3. Kopiere den Inhalt von `schema_complete.sql`
4. Füge ihn in den SQL Editor ein
5. Klicke auf **Run** oder drücke `Cmd/Ctrl + Enter`

## Wichtige Features

### Row Level Security (RLS)
Alle Tabellen haben RLS aktiviert mit spezifischen Policies:
- User können nur ihre eigenen Daten sehen/bearbeiten
- Admins haben vollen Zugriff
- Content ist öffentlich lesbar, aber nur Admins können schreiben
- Community-Chat ist für Mitglieder zugänglich

### Helper Functions
- `is_admin()` - Prüft ob User Admin ist
- `is_member()` - Prüft ob User Member ist
- `update_updated_at_column()` - Automatisches updated_at Update

### Auto-Profile Creation
Beim Registrieren wird automatisch ein User-Profile erstellt mit:
- Rolle: `member`
- Subscription-Status: `free`

### Seed Data
Das Schema enthält Seed-Daten für:
- Subscription-Pläne (Free, Pro, VIP)
- AI-Profile (Admin-Bot "Jarvis" und Member-Bot)

## Migration von altem Schema

Das alte Schema (`schema.sql`) mit `conversations` und `messages` bleibt bestehen für die Admin-Chats. Das neue Schema erweitert die Plattform um alle SaaS-Features.

## Nächste Schritte

Nach dem Schema-Setup:
1. User-Rollen-System implementieren
2. Route-Guards einrichten
3. Frontend-Komponenten erstellen
4. Backend-Services implementieren

