-- Verifizierung: Prüfe ob alle Tabellen erstellt wurden
-- Führe diese Query in Supabase aus, um zu prüfen ob alles korrekt ist

-- Zeige alle Tabellen
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Erwartete Tabellen (22 Stück):
-- achievements
-- ai_messages
-- ai_profiles
-- ai_sessions
-- audit_logs
-- community_channels
-- community_messages
-- community_threads
-- content_flags
-- courses
-- episode_module_links
-- lesson_progress
-- lessons
-- message_reactions
-- modules
-- podcast_episodes
-- quiz_attempts
-- quizzes
-- subscription_plans
-- subscriptions
-- user_achievements
-- user_profiles

