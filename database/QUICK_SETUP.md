# ⚡ Quick Setup - Datenbank

## 🎯 In 3 Schritten

### 1️⃣ Öffne Supabase SQL Editor
👉 https://supabase.com/dashboard/project/iupfthxiycbmixmuburl/sql/new

### 2️⃣ Kopiere das Schema
📄 Datei: `database/schema_complete.sql`
- Öffne die Datei
- Kopiere **alles** (Cmd/Ctrl + A, dann Cmd/Ctrl + C)

### 3️⃣ Führe es aus
- Füge es in den SQL Editor ein (Cmd/Ctrl + V)
- Klicke auf **"Run"** oder **Cmd/Ctrl + Enter**

## ✅ Fertig!

Das Schema erstellt:
- ✅ 22 Tabellen
- ✅ RLS Policies
- ✅ Helper Functions
- ✅ Seed Data (Subscription Plans, AI Profiles)
- ✅ Auto-Profile Creation Trigger

## 🔑 Admin-User erstellen

Nach dem Schema, führe aus:
```sql
UPDATE user_profiles 
SET role = 'admin' 
WHERE id = (SELECT id FROM auth.users WHERE email = 'deine@email.com' LIMIT 1);
```

---

**Schema-Datei**: `database/schema_complete.sql` (960 Zeilen)

