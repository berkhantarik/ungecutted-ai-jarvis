-- Ungecutted AI Platform - Komplettes Datenbank-Schema
-- Führe diese SQL-Befehle in der Supabase SQL Editor aus
-- Dieses Schema erweitert das bestehende Schema um alle SaaS-Features

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Funktion für automatisches updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Helper-Funktion: Prüft ob User Admin ist
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Helper-Funktion: Prüft ob User Member ist
CREATE OR REPLACE FUNCTION is_member()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('member', 'admin', 'mod')
  );
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- 1. subscription_plans (MUSS ZUERST ERSTELLT WERDEN - wird von user_profiles referenziert)
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- 'Free', 'Pro', 'VIP'
  price_monthly DECIMAL(10,2),
  price_yearly DECIMAL(10,2),
  features JSONB, -- Array von Features
  max_modules INTEGER,
  max_chatbot_messages INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. user_profiles (Erweitert auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'mod', 'member')),
  subscription_status TEXT DEFAULT 'free' CHECK (subscription_status IN ('free', 'pro', 'vip')),
  subscription_plan_id UUID REFERENCES subscription_plans(id),
  subscription_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES subscription_plans(id),
  status TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'expired', 'past_due')),
  stripe_subscription_id TEXT,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- CONTENT / LEARNING TABLES
-- ============================================================================

-- 4. courses
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  order_index INTEGER,
  is_published BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. modules
CREATE TABLE IF NOT EXISTS modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER,
  estimated_duration_minutes INTEGER,
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. lessons
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT, -- Markdown oder JSON
  content_type TEXT DEFAULT 'text' CHECK (content_type IN ('text', 'video', 'quiz', 'interactive')),
  video_url TEXT,
  order_index INTEGER,
  estimated_duration_minutes INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. lesson_progress
CREATE TABLE IF NOT EXISTS lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  progress_percentage INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE,
  time_spent_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, lesson_id)
);

-- 8. quizzes
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  questions JSONB NOT NULL, -- Array von Fragen
  passing_score INTEGER DEFAULT 70,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 9. quiz_attempts
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  score INTEGER,
  passed BOOLEAN,
  answers JSONB,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ============================================================================
-- COMMUNITY TABLES
-- ============================================================================

-- 10. community_channels
CREATE TABLE IF NOT EXISTS community_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT, -- 'general', 'learning', 'podcast', 'off-topic'
  is_public BOOLEAN DEFAULT TRUE,
  is_archived BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. community_threads
CREATE TABLE IF NOT EXISTS community_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES community_channels(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  is_pinned BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. community_messages
CREATE TABLE IF NOT EXISTS community_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES community_threads(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_edited BOOLEAN DEFAULT FALSE,
  edited_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. message_reactions
CREATE TABLE IF NOT EXISTS message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES community_messages(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(message_id, user_id, emoji)
);

-- ============================================================================
-- AI / CHATBOT TABLES
-- ============================================================================

-- 14. ai_sessions (Admin-Chatbot & Member-Chatbot)
CREATE TABLE IF NOT EXISTS ai_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  bot_type TEXT NOT NULL CHECK (bot_type IN ('admin', 'member')),
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 15. ai_messages
CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES ai_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB, -- Tool calls, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 16. ai_profiles (Bot-Konfiguration)
CREATE TABLE IF NOT EXISTS ai_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bot_type TEXT NOT NULL UNIQUE CHECK (bot_type IN ('admin', 'member')),
  system_prompt TEXT NOT NULL,
  model TEXT DEFAULT 'gpt-4',
  temperature DECIMAL(3,2) DEFAULT 0.7,
  max_tokens INTEGER DEFAULT 2000,
  tools_enabled BOOLEAN DEFAULT FALSE,
  rag_enabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- PODCAST TABLES
-- ============================================================================

-- 17. podcast_episodes
CREATE TABLE IF NOT EXISTS podcast_episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  audio_url TEXT NOT NULL,
  transcript TEXT,
  duration_seconds INTEGER,
  published_at TIMESTAMP WITH TIME ZONE,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 18. episode_module_links
CREATE TABLE IF NOT EXISTS episode_module_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id UUID REFERENCES podcast_episodes(id) ON DELETE CASCADE,
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  link_type TEXT DEFAULT 'recommended' CHECK (link_type IN ('required', 'recommended', 'optional')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(episode_id, module_id)
);

-- ============================================================================
-- GAMIFICATION TABLES
-- ============================================================================

-- 19. achievements
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  category TEXT CHECK (category IN ('learning', 'community', 'chatbot', 'special')),
  condition_type TEXT, -- 'modules_completed', 'messages_sent', etc.
  condition_value INTEGER,
  points INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 20. user_achievements
CREATE TABLE IF NOT EXISTS user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id, achievement_id)
);

-- ============================================================================
-- ADMIN / MODERATION TABLES
-- ============================================================================

-- 21. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 22. content_flags
CREATE TABLE IF NOT EXISTS content_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flagged_by UUID REFERENCES auth.users(id),
  content_type TEXT NOT NULL CHECK (content_type IN ('message', 'thread', 'user')),
  content_id UUID NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ============================================================================
-- INDEXES für Performance
-- ============================================================================

-- User Profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_subscription_status ON user_profiles(subscription_status);

-- Subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- Content
CREATE INDEX IF NOT EXISTS idx_courses_is_published ON courses(is_published);
CREATE INDEX IF NOT EXISTS idx_modules_course_id ON modules(course_id);
CREATE INDEX IF NOT EXISTS idx_modules_is_published ON modules(is_published);
CREATE INDEX IF NOT EXISTS idx_lessons_module_id ON lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_id ON lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson_id ON lesson_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON quiz_attempts(user_id);

-- Community
CREATE INDEX IF NOT EXISTS idx_community_channels_is_public ON community_channels(is_public);
CREATE INDEX IF NOT EXISTS idx_community_threads_channel_id ON community_threads(channel_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_thread_id ON community_messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_user_id ON community_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_created_at ON community_messages(created_at DESC);

-- AI
CREATE INDEX IF NOT EXISTS idx_ai_sessions_user_id ON ai_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_sessions_bot_type ON ai_sessions(bot_type);
CREATE INDEX IF NOT EXISTS idx_ai_messages_session_id ON ai_messages(session_id);

-- Podcast
CREATE INDEX IF NOT EXISTS idx_podcast_episodes_is_published ON podcast_episodes(is_published);
CREATE INDEX IF NOT EXISTS idx_podcast_episodes_published_at ON podcast_episodes(published_at DESC);

-- Gamification
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);

-- ============================================================================
-- TRIGGERS für updated_at
-- ============================================================================

-- Trigger für user_profiles
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für subscriptions
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für courses
DROP TRIGGER IF EXISTS update_courses_updated_at ON courses;
CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON courses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für modules
DROP TRIGGER IF EXISTS update_modules_updated_at ON modules;
CREATE TRIGGER update_modules_updated_at
  BEFORE UPDATE ON modules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für lessons
DROP TRIGGER IF EXISTS update_lessons_updated_at ON lessons;
CREATE TRIGGER update_lessons_updated_at
  BEFORE UPDATE ON lessons
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für lesson_progress
DROP TRIGGER IF EXISTS update_lesson_progress_updated_at ON lesson_progress;
CREATE TRIGGER update_lesson_progress_updated_at
  BEFORE UPDATE ON lesson_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für community_channels
DROP TRIGGER IF EXISTS update_community_channels_updated_at ON community_channels;
CREATE TRIGGER update_community_channels_updated_at
  BEFORE UPDATE ON community_channels
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für community_threads
DROP TRIGGER IF EXISTS update_community_threads_updated_at ON community_threads;
CREATE TRIGGER update_community_threads_updated_at
  BEFORE UPDATE ON community_threads
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für ai_sessions
DROP TRIGGER IF EXISTS update_ai_sessions_updated_at ON ai_sessions;
CREATE TRIGGER update_ai_sessions_updated_at
  BEFORE UPDATE ON ai_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für ai_profiles
DROP TRIGGER IF EXISTS update_ai_profiles_updated_at ON ai_profiles;
CREATE TRIGGER update_ai_profiles_updated_at
  BEFORE UPDATE ON ai_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger für podcast_episodes
DROP TRIGGER IF EXISTS update_podcast_episodes_updated_at ON podcast_episodes;
CREATE TRIGGER update_podcast_episodes_updated_at
  BEFORE UPDATE ON podcast_episodes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS auf allen Tabellen
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE podcast_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE episode_module_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_flags ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES: user_profiles
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id OR is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- RLS POLICIES: subscription_plans
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view subscription plans" ON subscription_plans;
CREATE POLICY "Anyone can view subscription plans"
  ON subscription_plans FOR SELECT
  USING (true);

-- ============================================================================
-- RLS POLICIES: subscriptions
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own subscriptions" ON subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "Users can insert own subscriptions" ON subscriptions;
CREATE POLICY "Users can insert own subscriptions"
  ON subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- RLS POLICIES: courses
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view published courses" ON courses;
CREATE POLICY "Anyone can view published courses"
  ON courses FOR SELECT
  USING (is_published = TRUE OR is_admin());

DROP POLICY IF EXISTS "Admins can manage courses" ON courses;
CREATE POLICY "Admins can manage courses"
  ON courses FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: modules
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view published modules" ON modules;
CREATE POLICY "Anyone can view published modules"
  ON modules FOR SELECT
  USING (
    is_published = TRUE AND EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = modules.course_id
      AND courses.is_published = TRUE
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage modules" ON modules;
CREATE POLICY "Admins can manage modules"
  ON modules FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: lessons
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view published lessons" ON lessons;
CREATE POLICY "Anyone can view published lessons"
  ON lessons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM modules
      JOIN courses ON courses.id = modules.course_id
      WHERE modules.id = lessons.module_id
      AND modules.is_published = TRUE
      AND courses.is_published = TRUE
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage lessons" ON lessons;
CREATE POLICY "Admins can manage lessons"
  ON lessons FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: lesson_progress
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own progress" ON lesson_progress;
CREATE POLICY "Users can view own progress"
  ON lesson_progress FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "Users can manage own progress" ON lesson_progress;
CREATE POLICY "Users can manage own progress"
  ON lesson_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- RLS POLICIES: quizzes
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view published quizzes" ON quizzes;
CREATE POLICY "Anyone can view published quizzes"
  ON quizzes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lessons
      JOIN modules ON modules.id = lessons.module_id
      JOIN courses ON courses.id = modules.course_id
      WHERE lessons.id = quizzes.lesson_id
      AND lessons.content_type = 'quiz'
      AND modules.is_published = TRUE
      AND courses.is_published = TRUE
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage quizzes" ON quizzes;
CREATE POLICY "Admins can manage quizzes"
  ON quizzes FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: quiz_attempts
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own quiz attempts" ON quiz_attempts;
CREATE POLICY "Users can view own quiz attempts"
  ON quiz_attempts FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "Users can create own quiz attempts" ON quiz_attempts;
CREATE POLICY "Users can create own quiz attempts"
  ON quiz_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- RLS POLICIES: community_channels
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view public channels" ON community_channels;
CREATE POLICY "Anyone can view public channels"
  ON community_channels FOR SELECT
  USING (is_public = TRUE OR is_member() OR is_admin());

DROP POLICY IF EXISTS "Members can create channels" ON community_channels;
CREATE POLICY "Members can create channels"
  ON community_channels FOR INSERT
  WITH CHECK (is_member() OR is_admin());

DROP POLICY IF EXISTS "Admins can manage channels" ON community_channels;
CREATE POLICY "Admins can manage channels"
  ON community_channels FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: community_threads
-- ============================================================================

DROP POLICY IF EXISTS "Members can view threads" ON community_threads;
CREATE POLICY "Members can view threads"
  ON community_threads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM community_channels
      WHERE community_channels.id = community_threads.channel_id
      AND (community_channels.is_public = TRUE OR is_member())
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Members can create threads" ON community_threads;
CREATE POLICY "Members can create threads"
  ON community_threads FOR INSERT
  WITH CHECK (is_member() AND auth.uid() = created_by);

DROP POLICY IF EXISTS "Admins can manage threads" ON community_threads;
CREATE POLICY "Admins can manage threads"
  ON community_threads FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: community_messages
-- ============================================================================

DROP POLICY IF EXISTS "Members can view messages" ON community_messages;
CREATE POLICY "Members can view messages"
  ON community_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM community_threads
      JOIN community_channels ON community_channels.id = community_threads.channel_id
      WHERE community_threads.id = community_messages.thread_id
      AND (community_channels.is_public = TRUE OR is_member())
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Members can create messages" ON community_messages;
CREATE POLICY "Members can create messages"
  ON community_messages FOR INSERT
  WITH CHECK (is_member() AND auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own messages" ON community_messages;
CREATE POLICY "Users can update own messages"
  ON community_messages FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own messages" ON community_messages;
CREATE POLICY "Users can delete own messages"
  ON community_messages FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- ============================================================================
-- RLS POLICIES: message_reactions
-- ============================================================================

DROP POLICY IF EXISTS "Members can view reactions" ON message_reactions;
CREATE POLICY "Members can view reactions"
  ON message_reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM community_messages
      JOIN community_threads ON community_threads.id = community_messages.thread_id
      JOIN community_channels ON community_channels.id = community_threads.channel_id
      WHERE community_messages.id = message_reactions.message_id
      AND (community_channels.is_public = TRUE OR is_member())
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Members can manage reactions" ON message_reactions;
CREATE POLICY "Members can manage reactions"
  ON message_reactions FOR ALL
  USING (is_member() AND auth.uid() = user_id)
  WITH CHECK (is_member() AND auth.uid() = user_id);

-- ============================================================================
-- RLS POLICIES: ai_sessions
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own sessions" ON ai_sessions;
CREATE POLICY "Users can view own sessions"
  ON ai_sessions FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "Users can create own sessions" ON ai_sessions;
CREATE POLICY "Users can create own sessions"
  ON ai_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own sessions" ON ai_sessions;
CREATE POLICY "Users can update own sessions"
  ON ai_sessions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own sessions" ON ai_sessions;
CREATE POLICY "Users can delete own sessions"
  ON ai_sessions FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- RLS POLICIES: ai_messages
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own session messages" ON ai_messages;
CREATE POLICY "Users can view own session messages"
  ON ai_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM ai_sessions
      WHERE ai_sessions.id = ai_messages.session_id
      AND ai_sessions.user_id = auth.uid()
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Users can create messages in own sessions" ON ai_messages;
CREATE POLICY "Users can create messages in own sessions"
  ON ai_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM ai_sessions
      WHERE ai_sessions.id = ai_messages.session_id
      AND ai_sessions.user_id = auth.uid()
    ) AND auth.uid() = user_id
  );

-- ============================================================================
-- RLS POLICIES: ai_profiles
-- ============================================================================

DROP POLICY IF EXISTS "Admins can manage ai profiles" ON ai_profiles;
CREATE POLICY "Admins can manage ai profiles"
  ON ai_profiles FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Anyone can view ai profiles" ON ai_profiles;
CREATE POLICY "Anyone can view ai profiles"
  ON ai_profiles FOR SELECT
  USING (true);

-- ============================================================================
-- RLS POLICIES: podcast_episodes
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view published episodes" ON podcast_episodes;
CREATE POLICY "Anyone can view published episodes"
  ON podcast_episodes FOR SELECT
  USING (is_published = TRUE OR is_admin());

DROP POLICY IF EXISTS "Admins can manage episodes" ON podcast_episodes;
CREATE POLICY "Admins can manage episodes"
  ON podcast_episodes FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: episode_module_links
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view episode links" ON episode_module_links;
CREATE POLICY "Anyone can view episode links"
  ON episode_module_links FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage episode links" ON episode_module_links;
CREATE POLICY "Admins can manage episode links"
  ON episode_module_links FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: achievements
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view achievements" ON achievements;
CREATE POLICY "Anyone can view achievements"
  ON achievements FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage achievements" ON achievements;
CREATE POLICY "Admins can manage achievements"
  ON achievements FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- RLS POLICIES: user_achievements
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own achievements" ON user_achievements;
CREATE POLICY "Users can view own achievements"
  ON user_achievements FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "System can insert achievements" ON user_achievements;
CREATE POLICY "System can insert achievements"
  ON user_achievements FOR INSERT
  WITH CHECK (true); -- Wird durch Trigger/Function gesteuert

-- ============================================================================
-- RLS POLICIES: audit_logs
-- ============================================================================

DROP POLICY IF EXISTS "Admins can view audit logs" ON audit_logs;
CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  USING (is_admin());

DROP POLICY IF EXISTS "System can insert audit logs" ON audit_logs;
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (true); -- Wird durch Trigger/Function gesteuert

-- ============================================================================
-- RLS POLICIES: content_flags
-- ============================================================================

DROP POLICY IF EXISTS "Members can view flags" ON content_flags;
CREATE POLICY "Members can view flags"
  ON content_flags FOR SELECT
  USING (is_member() OR is_admin());

DROP POLICY IF EXISTS "Members can create flags" ON content_flags;
CREATE POLICY "Members can create flags"
  ON content_flags FOR INSERT
  WITH CHECK (is_member() AND auth.uid() = flagged_by);

DROP POLICY IF EXISTS "Admins can manage flags" ON content_flags;
CREATE POLICY "Admins can manage flags"
  ON content_flags FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- SEED DATA: Subscription Plans
-- ============================================================================

INSERT INTO subscription_plans (name, price_monthly, price_yearly, features, max_modules, max_chatbot_messages)
VALUES
  ('Free', 0, 0, '["Basic access", "Limited modules", "Community chat"]'::jsonb, 3, 50),
  ('Pro', 19.99, 199.99, '["All modules", "Unlimited chatbot", "Priority support"]'::jsonb, NULL, NULL),
  ('VIP', 49.99, 499.99, '["All features", "Early access", "1-on-1 support"]'::jsonb, NULL, NULL)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED DATA: AI Profiles
-- ============================================================================

INSERT INTO ai_profiles (bot_type, system_prompt, model, temperature, max_tokens, tools_enabled, rag_enabled)
VALUES
  (
    'admin',
    'Du bist Jarvis, der Super-Agent für das Ungecutted AI Team. Du hast vollen Zugriff auf Projekt-Interna, Datenbank-Zugriff, Code-Generierung, Web-Suche, Berechnungen und alle Tools. Deine Aufgabe: Dem Team beim Bauen, Analysieren und Planen helfen.',
    'gpt-4',
    0.7,
    4000,
    true,
    false
  ),
  (
    'member',
    'Du bist ein hilfreicher Assistent für die Ungecutted AI Community. Du hilfst Mitgliedern bei Podcast-Inhalten erklären, Lernmodule unterstützen, Fragen beantworten und Empfehlungen geben. Du hast KEINEN Zugriff auf Admin-Funktionen, andere User-Daten oder Projekt-Interna. Basis: Podcast-Transkripte, Lernmodule, FAQ.',
    'gpt-4',
    0.7,
    2000,
    false,
    true
  )
ON CONFLICT (bot_type) DO NOTHING;

-- ============================================================================
-- FUNCTION: Auto-create user profile on signup
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, role, subscription_status)
  VALUES (
    NEW.id,
    'member',
    'free'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

