# 🎯 Masterplan: Ungecutted AI Community Platform

## 📋 Übersicht

Dieser Masterplan beschreibt die vollständige Entwicklung der Community-Plattform für Podcast-Zuhörer, getrennt vom Admin-Bereich.

---

## 🎨 Phase 1: Design & Konzept (Woche 1)

### 1.1 Feature-Brainstorming & Priorisierung

#### Core Features (Must-Have)
✅ **Community Hub** - Hauptseite für Community-User
✅ **Community Chat** - Chat zwischen Community-Mitgliedern
✅ **Lernmodule** - Strukturierte Lerninhalte zu Podcast-Themen
✅ **Community-Chatbot** - AI-Assistent speziell für Community-User
✅ **User Profile** - Profilseite mit Fortschritt & Achievements

#### Premium Features (Should-Have)
⭐ **Podcast Player** - Integrierter Player für Episoden
⭐ **Achievements System** - Gamification durch Erfolge
⭐ **Community Feed** - Live-Feed von Community-Aktivitäten
⭐ **Themen-basierte Chat-Räume** - Verschiedene Chat-Kategorien
⭐ **Lernfortschritt Tracking** - Visuelle Fortschrittsanzeige
⭐ **Social Features** - Follows, Likes, Kommentare

#### Nice-to-Have Features
💡 **Podcast-Transkripte** - Durchsuchbare Transkripte
💡 **Quiz & Tests** - Interaktive Wissensabfrage
💡 **Badges & Rangsystem** - Erweiterte Gamification
💡 **Community-Events** - Live-Sessions, Q&As
💡 **Content-Recommendations** - AI-basierte Empfehlungen
💡 **Export-Funktionen** - Zertifikate, Fortschritts-Export

### 1.2 User Journey Mapping

```
Neuer User
  ↓
Registrierung/Login
  ↓
Onboarding (Tutorial)
  ↓
Community Hub (Übersicht)
  ↓
  ├─→ Community Chat (Chatten)
  ├─→ Lernmodule (Lernen)
  ├─→ Community-Chatbot (Fragen stellen)
  ├─→ Podcast Player (Hören)
  └─→ Profil (Fortschritt sehen)
```

### 1.3 Design-Mockups & Wireframes
- Community Hub Layout
- Community Chat Interface
- Lernmodul-Ansicht
- Profil-Seite
- Mobile-Ansichten

---

## 🏗️ Phase 2: Datenbank-Setup (Woche 1-2)

### 2.1 Schema-Erweiterungen

#### Schritt 1: User-Rollen-System
```sql
-- user_roles Tabelle erstellen
-- RLS Policies für Rollen
-- Admin-User zuweisen
```

#### Schritt 2: Community-Chat-Tabellen
```sql
-- community_chat_rooms
-- community_messages
-- Indizes für Performance
-- RLS Policies
```

#### Schritt 3: Lernmodul-Tabellen
```sql
-- learning_modules
-- user_progress
-- Indizes & RLS
```

#### Schritt 4: Community-Chatbot-Tabellen
```sql
-- community_chatbot_conversations
-- community_chatbot_messages
-- RLS Policies
```

#### Schritt 5: Zusätzliche Features
```sql
-- achievements
-- podcast_episodes
-- user_achievements (Junction Table)
```

### 2.2 Seed-Daten
- Beispiel-Lernmodule erstellen
- Test-Chat-Räume anlegen
- Beispiel-Achievements definieren

---

## 💻 Phase 3: Frontend-Grundstruktur (Woche 2-3)

### 3.1 Routing & Navigation

#### Neue Routen
```
/community                    → Community Hub (Landing)
/community/chat              → Community Chat Übersicht
/community/chat/:roomId      → Spezifischer Chat-Raum
/community/learning          → Lernmodule Übersicht
/community/learning/:moduleId → Spezifisches Modul
/community/chatbot           → Community-Chatbot
/community/profile           → User-Profil
/community/achievements      → Achievements-Übersicht
```

#### Route-Guards
- Admin-User → Redirect zu `/admin/*`
- Community-User → Zugriff nur auf `/community/*`
- Nicht eingeloggt → Redirect zu `/login`

### 3.2 Layout-Komponenten

#### CommunityLayout.tsx
- Header mit Navigation
- Sidebar (optional)
- Footer
- Mobile-Menü

#### Navigation-Komponenten
- Hauptnavigation
- User-Menü (Profil, Logout)
- Breadcrumbs (optional)

### 3.3 Shared Components
- Button-Varianten
- Card-Komponenten
- Loading-States
- Error-Boundaries
- Toast-Notifications

---

## 🎨 Phase 4: Community Hub (Woche 3-4)

### 4.1 Hub-Hauptseite

#### Features
- **Hero-Section**: Willkommensnachricht, CTA-Buttons
- **Quick Stats**: 
  - Anzahl abgeschlossener Module
  - Community-Punkte
  - Letzte Aktivität
- **Aktuelle Lernmodule**: Schnellzugriff auf aktive Module
- **Community-Aktivität**: Live-Feed von Community-Events
- **Empfohlene Inhalte**: AI-basierte Empfehlungen
- **Quick Actions**: 
  - Zu Chat springen
  - Neues Modul starten
  - Community-Chatbot öffnen

#### Design
- Großzügige Whitespace
- Klare Call-to-Actions
- Visuelle Hierarchie
- Smooth Animations beim Laden

---

## 💬 Phase 5: Community Chat (Woche 4-5)

### 5.1 Chat-Übersicht

#### Features
- **Chat-Räume Liste**:
  - Öffentliche Räume
  - Private Räume (wenn Mitglied)
  - Erstellte Räume
- **Suchfunktion**: Nach Chat-Räumen suchen
- **Filter**: Nach Kategorien/Themen
- **Neuen Raum erstellen**: Button für Admins/Moderatoren

### 5.2 Chat-Raum-Interface

#### Features
- **Nachrichten-Liste**: 
  - Scrollbar mit Auto-Scroll
  - User-Avatare
  - Timestamps
  - Edit/Delete (eigene Nachrichten)
- **Eingabefeld**: 
  - Rich Text (optional)
  - Emoji-Picker
  - Datei-Upload (optional)
- **Online-Status**: Wer ist gerade online?
- **Typing-Indicator**: Wer tippt gerade?
- **Real-time Updates**: Supabase Realtime

#### Design
- Slack/Discord-ähnliches Design
- Klare Nachrichten-Trennung
- Hover-Effekte
- Smooth Scrolling

### 5.3 Chat-Funktionalitäten

#### Basis
- Nachrichten senden
- Nachrichten löschen (eigene)
- Nachrichten bearbeiten (eigene)
- Real-time Synchronisation

#### Erweitert
- Mentions (@username)
- Reactions (👍, ❤️, etc.)
- Threads (Antworten auf Nachrichten)
- Datei-Uploads
- Code-Blocks (Syntax-Highlighting)

---

## 📚 Phase 6: Lernmodule (Woche 5-7)

### 6.1 Modul-Übersicht

#### Features
- **Modul-Grid**: 
  - Karten-Layout
  - Fortschrittsanzeige pro Modul
  - Schwierigkeitsgrad
  - Geschätzte Dauer
- **Filter & Sortierung**:
  - Nach Kategorie
  - Nach Schwierigkeit
  - Nach Fortschritt (Neu, In Progress, Abgeschlossen)
- **Suchfunktion**: Nach Modulen suchen

### 6.2 Modul-Detail-Ansicht

#### Features
- **Modul-Header**:
  - Titel & Beschreibung
  - Fortschrittsanzeige
  - Geschätzte Dauer
  - Schwierigkeitsgrad
- **Inhalts-Struktur**:
  - Lektionen-Liste
  - Checkboxen für abgeschlossene Lektionen
  - Navigation zwischen Lektionen
- **Lerninhalt**:
  - Rich Text Content
  - Videos (optional)
  - Bilder
  - Interaktive Elemente
- **Aktionen**:
  - "Als abgeschlossen markieren"
  - "Weiter zum nächsten Modul"
  - "Zurück zur Übersicht"

### 6.3 Fortschritts-Tracking

#### Features
- **Profil-Integration**: Fortschritt im Profil anzeigen
- **Achievements**: Automatische Achievements bei Abschluss
- **Statistiken**: 
  - Abgeschlossene Module
  - Gesamte Lernzeit
  - Aktuelle Streak

### 6.4 Modul-Typen

#### Text-basierte Module
- Strukturierter Text
- Bilder
- Links

#### Interaktive Module
- Quiz-Fragen
- Drag & Drop
- Code-Editor (optional)

#### Video-Module
- Embedded Videos
- Transkripte
- Notizen

---

## 🤖 Phase 7: Community-Chatbot (Woche 7-8)

### 7.1 Chatbot-Interface

#### Features
- **Chat-Interface**: Ähnlich wie Admin-Chat, aber mit Community-Branding
- **Konversations-Historie**: Gespeicherte Gespräche
- **Quick Actions**: Vorgefertigte Fragen
- **Context-Aware**: Kennt Podcast-Inhalte & Lernmodule

### 7.2 Chatbot-Capabilities

#### Eingeschränkte Features (vs. Admin-Chatbot)
- ❌ Kein Agent-Modus
- ❌ Keine Tools (Code-Generierung, etc.)
- ✅ Podcast-spezifische Fragen beantworten
- ✅ Lernmodul-Hilfe
- ✅ Community-Fragen
- ✅ Empfehlungen geben

### 7.3 Prompt-Engineering

#### System-Prompt für Community-Chatbot
```
Du bist ein hilfreicher Assistent für die Ungecutted AI Community.
Deine Aufgabe ist es, Community-Mitgliedern bei Fragen zu helfen:
- Podcast-Inhalte erklären
- Lernmodule unterstützen
- Community-Fragen beantworten
- Empfehlungen geben

Du hast KEINEN Zugriff auf Admin-Funktionen.
```

---

## 👤 Phase 8: User Profile & Achievements (Woche 8-9)

### 8.1 Profil-Seite

#### Features
- **User-Info**:
  - Avatar (optional)
  - Username
  - Mitglied seit
  - Community-Punkte
- **Statistiken**:
  - Abgeschlossene Module
  - Gesamte Lernzeit
  - Community-Beiträge
  - Chatbot-Interaktionen
- **Fortschritts-Visualisierung**:
  - Progress-Bars
  - Charts (optional)
  - Timeline

### 8.2 Achievements-System

#### Achievement-Typen
- **Lern-Achievements**:
  - "Erstes Modul abgeschlossen"
  - "10 Module abgeschlossen"
  - "Lern-Streak: 7 Tage"
- **Community-Achievements**:
  - "Erste Nachricht gesendet"
  - "100 Nachrichten gesendet"
  - "Hilfreichster Community-Member"
- **Chatbot-Achievements**:
  - "Erste Frage gestellt"
  - "50 Fragen gestellt"

#### Achievement-Design
- Badge-Icons
- Animierte Unlock-Animationen
- Progress-Indikatoren
- Kategorien

---

## 🎵 Phase 9: Podcast Player (Woche 9-10)

### 9.1 Player-Interface

#### Features
- **Player-Controls**:
  - Play/Pause
  - Vor/Zurück (10s)
  - Geschwindigkeit (0.5x - 2x)
  - Volume
  - Progress-Bar
- **Episode-Info**:
  - Titel
  - Beschreibung
  - Veröffentlichungsdatum
  - Dauer
- **Playlist**: 
  - Weitere Episoden
  - Queue

### 9.2 Integration mit Lernmodulen
- Episoden können mit Lernmodulen verknüpft sein
- "Höre diese Episode, bevor du das Modul startest"

---

## 🎨 Phase 10: Visual Effects & Polish (Woche 10-11)

### 10.1 Animationen

#### Micro-Interactions
- Button-Hover-Effekte
- Card-Hover-Transitions
- Loading-Animationen
- Success/Error-Animationen

#### Page-Transitions
- Smooth Route-Transitions
- Fade-In/Fade-Out
- Slide-Transitions

### 10.2 Glassmorphism & Modern Effects
- Glassmorphism-Cards
- Gradient-Overlays
- Blur-Effekte
- Shadow-Variations

### 10.3 Responsive Design
- Mobile-Optimierung
- Tablet-Layout
- Desktop-Enhancements

---

## 🔧 Phase 11: Backend-Services (Parallel zu Frontend)

### 11.1 Supabase Services

#### Community Chat Service
```typescript
- createChatRoom()
- joinChatRoom()
- sendMessage()
- getMessages()
- subscribeToMessages()
```

#### Learning Service
```typescript
- getModules()
- getModuleById()
- updateProgress()
- getProgress()
- markAsCompleted()
```

#### Community Chatbot Service
```typescript
- createConversation()
- sendMessage()
- getConversations()
- getMessages()
```

### 11.2 Real-time Subscriptions
- Chat-Nachrichten
- Online-Status
- Typing-Indicator
- Achievement-Unlocks

---

## 🧪 Phase 12: Testing & QA (Woche 11-12)

### 12.1 Testing
- Unit Tests für Services
- Integration Tests für API
- E2E Tests für User-Flows
- Performance Tests

### 12.2 Bug-Fixes
- Kritische Bugs
- UI/UX-Verbesserungen
- Performance-Optimierungen

---

## 🚀 Phase 13: Deployment & Launch (Woche 12)

### 13.1 Pre-Launch
- Finale Tests
- Content-Erstellung (Lernmodule, etc.)
- Dokumentation
- User-Guide

### 13.2 Launch
- Production-Deployment
- Monitoring einrichten
- User-Feedback-System

### 13.3 Post-Launch
- Bug-Fixes
- Feature-Updates basierend auf Feedback
- Performance-Monitoring

---

## 📊 Implementierungs-Priorität

### MVP (Minimum Viable Product)
1. ✅ Community Hub
2. ✅ Community Chat (Basis)
3. ✅ Lernmodule (Basis)
4. ✅ Community-Chatbot (Basis)
5. ✅ User Profile (Basis)

### Version 1.0
6. ⭐ Achievements System
7. ⭐ Podcast Player
8. ⭐ Erweiterte Chat-Features
9. ⭐ Fortschritts-Tracking

### Version 2.0
10. 💡 Quiz & Tests
11. 💡 Community Feed
12. 💡 Social Features
13. 💡 Content-Recommendations

---

## 🛠️ Technische Details

### Dependencies (Neu)
```json
{
  "framer-motion": "^10.x",        // Animationen
  "react-markdown": "^8.x",         // Markdown für Lernmodule
  "react-player": "^2.x",          // Video-Player
  "date-fns": "^2.x",              // Datum-Formatierung
  "react-hot-toast": "^2.x"        // Toast-Notifications
}
```

### Performance-Optimierungen
- Code-Splitting pro Route
- Lazy Loading für Module
- Virtual Scrolling für Chat-Nachrichten
- Image Optimization
- Caching-Strategien

### Accessibility
- ARIA-Labels
- Keyboard-Navigation
- Screen-Reader-Support
- Color-Contrast

---

## 📝 Nächste Schritte

1. **Architektur-Review**: Architekturplan durchgehen
2. **Feature-Priorisierung**: MVP-Features festlegen
3. **Design-Mockups**: Erste Mockups erstellen
4. **Datenbank-Setup**: Schema-Erweiterungen implementieren
5. **Frontend-Start**: Erste Komponenten bauen

---

## 🎯 Erfolgs-Metriken

### Engagement
- Tägliche aktive User (DAU)
- Durchschnittliche Session-Dauer
- Module-Abschlussrate
- Chat-Aktivität

### Lernen
- Abgeschlossene Module pro User
- Durchschnittliche Lernzeit
- Achievement-Unlock-Rate

### Community
- Chat-Nachrichten pro Tag
- Neue Chat-Räume
- Community-Chatbot-Interaktionen

---

**Viel Erfolg bei der Umsetzung! 🚀**

