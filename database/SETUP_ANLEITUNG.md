# 🚀 Datenbank-Setup Anleitung

## Schnellstart

Das Schema ist in `schema_complete.sql` enthalten. Führe es in Supabase aus:

### Schritt 1: Öffne Supabase Dashboard
1. Gehe zu: https://supabase.com/dashboard
2. Wähle dein Projekt: `iupfthxiycbmixmuburl`

### Schritt 2: SQL Editor öffnen
1. Klicke im linken Menü auf **"SQL Editor"**
2. Klicke auf **"New query"**

### Schritt 3: Schema ausführen
1. Öffne die Datei: `database/schema_complete.sql`
2. Kopiere **den gesamten Inhalt** (960 Zeilen)
3. Füge ihn in den SQL Editor ein
4. Klicke auf **"Run"** oder drücke **Cmd/Ctrl + Enter**

### Schritt 4: Prüfen
Nach dem Ausführen sollten folgende Tabellen erstellt sein:
- ✅ user_profiles
- ✅ subscription_plans
- ✅ subscriptions
- ✅ courses, modules, lessons
- ✅ community_channels, community_threads, community_messages
- ✅ ai_sessions, ai_messages, ai_profiles
- ✅ podcast_episodes
- ✅ achievements, user_achievements
- ✅ audit_logs, content_flags

**Insgesamt: 22 Tabellen**

### Schritt 5: Admin-User erstellen
Nach dem Schema-Setup, führe diese Query aus:

```sql
-- Ersetze 'deine_user_id' mit deiner tatsächlichen User-ID
UPDATE user_profiles 
SET role = 'admin' 
WHERE id = 'deine_user_id';
```

**Wie finde ich meine User-ID?**
1. Gehe zu Supabase Dashboard → Authentication → Users
2. Kopiere die UUID deines Users
3. Verwende sie in der Query oben

## ✅ Fertig!

Nach dem Setup kannst du die App starten:
```bash
cd frontend
npm run dev
```

## 🔍 Troubleshooting

**Problem**: "relation does not exist"
**Lösung**: Stelle sicher, dass du das komplette Schema ausgeführt hast

**Problem**: "function is_admin() does not exist"
**Lösung**: Die Helper-Functions müssen vor den RLS Policies erstellt werden. Führe das Schema nochmal komplett aus.

**Problem**: "permission denied"
**Lösung**: Prüfe ob du im richtigen Supabase-Projekt bist

---

**Das Schema ist bereit in: `database/schema_complete.sql`**

