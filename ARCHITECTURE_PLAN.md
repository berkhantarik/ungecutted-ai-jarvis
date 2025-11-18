# 🏗️ Architekturplan: Ungecutted AI Community Platform

## 📐 System-Architektur Übersicht

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + TypeScript)                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────┐      ┌──────────────────────┐       │
│  │   ADMIN-BEREICH       │      │  COMMUNITY-BEREICH   │       │
│  │   (Bestehend)        │      │   (Neu)              │       │
│  ├──────────────────────┤      ├──────────────────────┤       │
│  │ • Dashboard          │      │ • Community Hub      │       │
│  │ • Admin Chatbot      │      │ • Community Chat     │       │
│  │ • Jarvis (Agent)     │      │ • Lernmodule         │       │
│  │ • Podcast Management │      │ • Community Chatbot  │       │
│  └──────────────────────┘      │ • Profile            │       │
│                                 │ • Achievements       │       │
│                                 │ • Podcast Player     │       │
│                                 └──────────────────────┘       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Supabase)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │  Auth        │  │  Database    │  │  Storage     │        │
│  │  (RLS)       │  │  (PostgreSQL)│  │  (Files)     │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────┐     │
│  │  Tabellen:                                           │     │
│  │  • users (erweitert)                                 │     │
│  │  • admin_conversations (Admin-Chats)                 │     │
│  │  • community_chat_rooms (Community-Chats)            │     │
│  │  • community_messages (Community-Nachrichten)        │     │
│  │  • learning_modules (Lernmodule)                     │     │
│  │  • user_progress (Fortschritt)                       │     │
│  │  • achievements (Erfolge)                             │     │
│  │  • podcast_episodes (Episoden)                       │     │
│  │  • community_chatbot_conversations (Community-AI)   │     │
│  └──────────────────────────────────────────────────────┘     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNE SERVICES                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  • OpenAI API (Admin-Chatbot + Community-Chatbot)              │
│  • MCP Server (nur für Admin-Bereich)                          │
│  • Real-time Subscriptions (Supabase Realtime)                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🔐 Rollen & Zugriffsrechte

### Admin-Rolle
- **Zugriff**: Nur Admin-Bereich (`/admin/*`)
- **Features**: 
  - Dashboard
  - Jarvis (Agent-Modus)
  - Admin-Chatbot (voller Funktionsumfang)
  - Podcast-Management
  - Community-Verwaltung (optional)

### Community-User-Rolle
- **Zugriff**: Nur Community-Bereich (`/community/*`)
- **Features**:
  - Community Hub
  - Community Chat
  - Lernmodule
  - Community-Chatbot (eingeschränkter Funktionsumfang)
  - Profil & Achievements
  - Podcast-Player

### Trennung
- **Separate Routen**: `/admin/*` vs `/community/*`
- **Separate Datenbank-Tabellen**: Admin-Chats vs Community-Chats
- **Separate Chatbots**: Unterschiedliche Prompts & Capabilities
- **RLS Policies**: Strikte Trennung durch Row Level Security

## 📁 Frontend-Struktur

```
frontend/src/
├── App.tsx                    # Router mit Rollen-basierter Navigation
├── components/
│   ├── admin/                 # Admin-spezifische Komponenten
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminChat.tsx
│   │   └── ...
│   ├── community/             # Community-spezifische Komponenten
│   │   ├── CommunityHub.tsx
│   │   ├── CommunityChat.tsx
│   │   ├── LearningModule.tsx
│   │   ├── ModuleCard.tsx
│   │   ├── CommunityChatbot.tsx
│   │   ├── UserProfile.tsx
│   │   ├── Achievements.tsx
│   │   └── PodcastPlayer.tsx
│   └── shared/                # Gemeinsame Komponenten
│       ├── Layout.tsx
│       ├── Navigation.tsx
│       └── ...
├── pages/
│   ├── admin/
│   │   ├── AdminDashboard.tsx
│   │   └── AdminChat.tsx
│   └── community/
│       ├── CommunityHub.tsx
│       ├── CommunityChat.tsx
│       ├── Learning.tsx
│       └── Profile.tsx
├── services/
│   ├── supabase.ts            # Erweitert für neue Tabellen
│   ├── adminChatbot.ts        # Admin-Chatbot Service
│   ├── communityChatbot.ts    # Community-Chatbot Service
│   ├── communityChat.ts       # Community-Chat Service
│   ├── learning.ts            # Lernmodule Service
│   └── realtime.ts            # Real-time Subscriptions
├── hooks/
│   ├── useAuth.ts             # Erweitert für Rollen
│   ├── useCommunityChat.ts    # Community-Chat Hook
│   ├── useLearning.ts         # Lernmodule Hook
│   └── useRealtime.ts         # Real-time Hook
└── types/
    ├── admin.ts               # Admin-Typen
    ├── community.ts           # Community-Typen
    └── index.ts               # Gemeinsame Typen
```

## 🗄️ Datenbank-Schema (Erweiterungen)

### Neue Tabellen

#### 1. `user_roles`
```sql
- id (UUID, PK)
- user_id (UUID, FK → auth.users)
- role (TEXT: 'admin' | 'community_user')
- created_at (TIMESTAMP)
```

#### 2. `community_chat_rooms`
```sql
- id (UUID, PK)
- name (TEXT)
- description (TEXT)
- created_by (UUID, FK → auth.users)
- is_public (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 3. `community_messages`
```sql
- id (UUID, PK)
- room_id (UUID, FK → community_chat_rooms)
- user_id (UUID, FK → auth.users)
- content (TEXT)
- created_at (TIMESTAMP)
```

#### 4. `learning_modules`
```sql
- id (UUID, PK)
- title (TEXT)
- description (TEXT)
- content (TEXT/JSON)
- order_index (INTEGER)
- is_published (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 5. `user_progress`
```sql
- id (UUID, PK)
- user_id (UUID, FK → auth.users)
- module_id (UUID, FK → learning_modules)
- progress_percentage (INTEGER)
- completed_at (TIMESTAMP, nullable)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 6. `achievements`
```sql
- id (UUID, PK)
- user_id (UUID, FK → auth.users)
- achievement_type (TEXT)
- achievement_data (JSONB)
- unlocked_at (TIMESTAMP)
```

#### 7. `podcast_episodes`
```sql
- id (UUID, PK)
- title (TEXT)
- description (TEXT)
- audio_url (TEXT)
- duration (INTEGER)
- published_at (TIMESTAMP)
- created_at (TIMESTAMP)
```

#### 8. `community_chatbot_conversations`
```sql
- id (UUID, PK)
- user_id (UUID, FK → auth.users)
- title (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 9. `community_chatbot_messages`
```sql
- id (UUID, PK)
- conversation_id (UUID, FK → community_chatbot_conversations)
- user_id (UUID, FK → auth.users)
- role (TEXT: 'user' | 'assistant')
- content (TEXT)
- created_at (TIMESTAMP)
```

### Erweiterte Tabellen

#### `conversations` → `admin_conversations`
- Umbenennung für Klarheit (optional, oder separate Tabelle)

## 🔄 Real-time Features

### Supabase Realtime Subscriptions
- **Community Chat**: Live-Updates für neue Nachrichten
- **Online-Status**: Wer ist gerade online?
- **Lernfortschritt**: Live-Updates für Achievements
- **Community-Aktivität**: Live-Feed von Community-Events

## 🎨 Design-System

### Konsistenz
- **Gleiche Design-Sprache**: Community-Bereich nutzt das bestehende Design-System
- **Erweiterte Visual Effects**: 
  - Smooth Animations
  - Micro-Interactions
  - Glassmorphism-Effekte
  - Gradient-Overlays
  - Hover-States

### Farbpalette
- **Admin**: Bestehende Palette (Slate-900, etc.)
- **Community**: Gleiche Basis, aber mit Community-spezifischen Akzenten

## 🚀 Performance-Optimierungen

1. **Code-Splitting**: Separate Bundles für Admin und Community
2. **Lazy Loading**: Module werden on-demand geladen
3. **Caching**: Supabase Queries mit intelligentem Caching
4. **Optimistic Updates**: Sofortiges UI-Feedback bei Aktionen
5. **Pagination**: Für Chat-Nachrichten und Lernmodule

## 🔒 Sicherheit

1. **RLS Policies**: Strikte Trennung zwischen Admin und Community
2. **Role-Based Access**: Frontend + Backend Validierung
3. **Input Validation**: Sanitization für User-Input
4. **Rate Limiting**: Schutz vor Spam/Abuse
5. **Content Moderation**: Optional für Community-Chat

## 📱 Responsive Design

- **Mobile-First**: Optimiert für alle Geräte
- **Touch-Optimized**: Große Touch-Targets
- **Progressive Enhancement**: Funktioniert auch ohne JS

## 🔌 API-Integration

### OpenAI API
- **Admin-Chatbot**: Volle Capabilities (Agent-Modus, Tools)
- **Community-Chatbot**: Eingeschränkt (nur Chat, Podcast-spezifisch)

### Supabase
- **Auth**: Rollen-basierte Authentifizierung
- **Database**: Alle neuen Tabellen
- **Realtime**: Live-Updates
- **Storage**: Für Podcast-Audio-Dateien (optional)

## 🧪 Testing-Strategie

1. **Unit Tests**: Services & Hooks
2. **Integration Tests**: API-Interaktionen
3. **E2E Tests**: User-Flows
4. **Performance Tests**: Ladezeiten & Real-time Performance

