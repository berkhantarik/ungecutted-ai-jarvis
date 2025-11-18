# Git-System für Profis - Komplett-Anleitung 🎯

## Das System im Überblick

### Main = Dein "Goldener Standard"

**Main ist:**
- ✅ Immer funktionierend
- ✅ Immer deploybar
- ✅ Immer getestet
- ✅ Dein "Sicherheitsnetz"

**Main ist NICHT:**
- ❌ Experimentierplatz
- ❌ "Work in Progress"
- ❌ "Vielleicht funktioniert es"

**Regel:** Nur Code, der **100% funktioniert**, kommt in Main.

## Wie funktioniert das System?

### 1. Main = Deine Basis-Version

```
Main (Version 1.0) → Funktioniert perfekt
  ↓
Feature Branch → Experiment
  ↓
Funktioniert? → Merge zu Main (Version 1.1)
Funktioniert nicht? → Branch löschen, Main bleibt 1.0
```

### 2. Feature Branches = Experimente

Jedes Feature bekommt einen eigenen Branch:
- `feature/admin-dashboard` → Experiment für Admin Dashboard
- `feature/context7-integration` → Experiment für Context7
- `feature/user-profiles` → Experiment für User Profiles

**Regel:** 1 Feature = 1 Branch

### 3. Commits = Checkpoints

Jeder Commit ist ein "Checkpoint":
```
Commit 1: "feat: Admin Dashboard Grundgerüst"
Commit 2: "feat: Admin Dashboard - User Liste hinzugefügt"
Commit 3: "feat: Admin Dashboard - Filter funktioniert"
```

**Wenn etwas schief geht:**
- Gehe zurück zu Commit 2
- Oder zurück zu Commit 1
- Oder zurück zu Main

## Wie erkenne ich, ob ich den richtigen Weg gehe?

### Check 1: Funktioniert der Code?

```bash
# Frontend starten
cd frontend
npm run dev

# Prüfen:
# ✅ Startet ohne Fehler?
# ✅ Seiten laden?
# ✅ Features funktionieren?
```

### Check 2: Gibt es Fehler in der Console?

```bash
# Browser öffnen (F12)
# Prüfen:
# ✅ Keine roten Fehler?
# ✅ Keine Warnungen?
```

### Check 3: Macht das Feature was es soll?

**Beispiel:** Du baust "User Profile Edit"

**Checkliste:**
- [ ] Kann ich mein Profil öffnen?
- [ ] Kann ich Daten ändern?
- [ ] Werden Änderungen gespeichert?
- [ ] Funktioniert es nach Neuladen?

**Wenn ALLES ✅ → Du bist auf dem richtigen Weg**
**Wenn etwas ❌ → STOP, zurück zu Main**

### Check 4: Hat die KI den Plan befolgt?

**Vor jedem Feature:**
1. Schreibe einen Plan (was soll gemacht werden)
2. KI arbeitet nach Plan
3. Prüfe: Wurde der Plan befolgt?

**Beispiel:**
```
Plan: "Füge User Profile Edit hinzu"
KI macht: User Profile Edit + Admin Dashboard + Chat Features
→ ❌ KI hat halluziniert, zu viel gemacht
→ Zurück zu Main, neu starten
```

## Wie setze ich zurück?

### Option 1: Zurück zu Main (alles verwerfen)

```bash
# 1. Aktuellen Branch verlassen
git checkout main

# 2. Branch löschen (alle Änderungen weg)
git branch -D feature/mein-feature

# 3. Main ist wieder sauber
# Du kannst neu starten
```

### Option 2: Zurück zu einem bestimmten Commit

```bash
# 1. Sieh dir Commits an
git log --oneline

# 2. Gehe zurück zu einem Commit
git reset --hard <commit-hash>

# Beispiel:
git reset --hard abc1234
```

### Option 3: Nur bestimmte Dateien zurücksetzen

```bash
# Eine Datei zurücksetzen
git checkout main -- frontend/src/pages/Login.tsx

# Mehrere Dateien
git checkout main -- frontend/src/pages/Login.tsx frontend/src/pages/Register.tsx
```

## Das perfekte Workflow-System

### Schritt 1: Plan schreiben

**Vor jedem Feature:**
1. Schreibe was gemacht werden soll
2. Liste die Schritte auf
3. Definiere "Erfolg" (wie sieht es aus wenn fertig?)

**Beispiel:**
```
Feature: User Profile Edit

Plan:
1. Profil-Seite öffnen
2. Edit-Button hinzufügen
3. Formular für Name, Email
4. Speichern-Button
5. Daten in Supabase speichern

Erfolg:
- User kann Profil öffnen
- User kann Daten ändern
- Änderungen werden gespeichert
- Nach Neuladen sind Änderungen da
```

### Schritt 2: Branch erstellen

```bash
git checkout main
git pull origin main
git checkout -b feature/user-profile-edit
```

### Schritt 3: Schrittweise arbeiten

```bash
# Schritt 1: Profil-Seite öffnen
# ... Code schreiben ...
git add .
git commit -m "feat: Profil-Seite öffnen"

# Schritt 2: Edit-Button hinzufügen
# ... Code schreiben ...
git add .
git commit -m "feat: Edit-Button hinzugefügt"

# Schritt 3: Formular
# ... Code schreiben ...
git add .
git commit -m "feat: Formular für Name und Email"
```

**Vorteil:** Jeder Schritt ist ein Checkpoint. Wenn Schritt 3 schief geht, kannst du zu Schritt 2 zurück.

### Schritt 4: Nach jedem Schritt testen

```bash
# Frontend starten
npm run dev

# Prüfen:
# ✅ Funktioniert der neue Schritt?
# ✅ Gibt es Fehler?
# ✅ Macht es was es soll?
```

**Wenn ❌ → STOP, zurück zum letzten Commit**

### Schritt 5: Wenn fertig → Merge

```bash
# 1. Nochmal alles testen
npm run dev
# ✅ Alles funktioniert?

# 2. Zu Main wechseln
git checkout main

# 3. Merge
git merge feature/user-profile-edit

# 4. Nochmal testen auf Main
npm run dev
# ✅ Alles funktioniert noch?

# 5. Branch löschen
git branch -d feature/user-profile-edit

# 6. Pushen (wenn du mit anderen arbeitest)
git push origin main
```

## Wie checke ich, ob ich auf dem richtigen Weg bin?

### Checkliste vor jedem Commit:

- [ ] **Code kompiliert ohne Fehler?**
  ```bash
  npm run build  # Sollte ohne Fehler durchlaufen
  ```

- [ ] **Frontend startet?**
  ```bash
  npm run dev  # Sollte starten
  ```

- [ ] **Keine Console-Fehler?**
  - Browser öffnen (F12)
  - Prüfen: Keine roten Fehler

- [ ] **Feature macht was es soll?**
  - Teste das Feature manuell
  - Funktioniert es wie geplant?

- [ ] **Nichts kaputt gemacht?**
  - Teste andere Features
  - Funktioniert alles noch?

**Wenn ALLES ✅ → Du bist auf dem richtigen Weg**
**Wenn etwas ❌ → STOP, zurück**

## Automatische Checks (später möglich)

### Pre-Commit Hooks (optional, für später)

Diese können automatisch prüfen:
- Code-Formatierung
- Linter-Fehler
- Tests

**Aber:** Für den Anfang reichen manuelle Checks.

## Rollback-Strategien

### Strategie 1: "Alles weg" (wenn komplett schief)

```bash
git checkout main
git branch -D feature/mein-feature
# Neu starten
```

### Strategie 2: "Ein Schritt zurück" (wenn nur letzter Schritt schief)

```bash
# Letzten Commit rückgängig machen
git reset --hard HEAD~1
```

### Strategie 3: "Bestimmte Datei zurücksetzen" (wenn nur eine Datei schief)

```bash
git checkout main -- frontend/src/pages/Login.tsx
```

## Zusammenfassung

### Main = Goldener Standard
- Immer funktionierend
- Immer getestet
- Immer deploybar

### Feature Branches = Experimente
- 1 Feature = 1 Branch
- Schrittweise Commits
- Nach jedem Schritt testen

### Checks = Sicherheit
- Code kompiliert?
- Frontend startet?
- Keine Fehler?
- Feature funktioniert?
- Nichts kaputt?

### Rollback = Rettung
- Zurück zu Main (alles weg)
- Zurück zu Commit (ein Schritt)
- Zurück einzelne Datei (nur diese)

---

**Jetzt setzen wir das System um!** 🚀

