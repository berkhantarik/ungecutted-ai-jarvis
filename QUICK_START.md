# Quick Start - Git Workflow für KI-Entwicklung 🚀

## Bevor du anfängst zu arbeiten

### 1. Prüfe deinen Status
```bash
./git-check-script.sh
```

Dieses Script prüft:
- ✅ Bist du auf einem Feature Branch?
- ✅ Gibt es uncommitted Änderungen?
- ✅ Kompiliert der Code?
- ✅ Status deiner Branches

### 2. Erstelle Feature Branch
```bash
# Zurück zu main
git checkout main

# Neuen Branch erstellen
git checkout -b feature/mein-feature-name
```

## Während der Arbeit

### Regelmäßig committen
```bash
# Änderungen hinzufügen
git add .

# Committen mit klarer Nachricht
git commit -m "feat: was du gemacht hast"
```

**Regel:** Nach jedem logischen Schritt committen!

### Prüfen ob alles funktioniert
```bash
# Frontend starten
cd frontend
npm run dev

# Prüfen:
# ✅ Startet ohne Fehler?
# ✅ Keine Console-Fehler (F12)?
# ✅ Feature funktioniert?
```

**Wenn ❌ → STOP, zurück zum letzten Commit**

## Wenn etwas schief geht

### Option 1: Alles verwerfen, neu starten
```bash
# Zurück zu main
git checkout main

# Branch löschen
git branch -D feature/mein-feature

# Neu starten
git checkout -b feature/mein-feature-v2
```

### Option 2: Ein Commit zurück
```bash
# Letzten Commit rückgängig
git reset --hard HEAD~1
```

### Option 3: Eine Datei zurücksetzen
```bash
# Zurück zu Main-Version
git checkout main -- frontend/src/pages/Login.tsx
```

## Wenn fertig

### Merge zu Main
```bash
# 1. Nochmal alles testen
npm run dev
# ✅ Alles funktioniert?

# 2. Zu Main wechseln
git checkout main

# 3. Merge
git merge feature/mein-feature

# 4. Nochmal testen
npm run dev
# ✅ Alles funktioniert noch?

# 5. Branch löschen
git branch -d feature/mein-feature

# 6. Pushen (wenn nötig)
git push origin main
```

## Checkliste: Bin ich auf dem richtigen Weg?

Vor jedem Commit prüfen:

- [ ] **Code kompiliert?**
  ```bash
  npm run build
  ```

- [ ] **Frontend startet?**
  ```bash
  npm run dev
  ```

- [ ] **Keine Console-Fehler?**
  - Browser öffnen (F12)
  - Prüfen: Keine roten Fehler

- [ ] **Feature macht was es soll?**
  - Teste das Feature
  - Funktioniert es?

- [ ] **Nichts kaputt gemacht?**
  - Teste andere Features
  - Funktioniert alles noch?

**Wenn ALLES ✅ → Du bist auf dem richtigen Weg**
**Wenn etwas ❌ → STOP, zurück**

## Wichtige Regeln

1. **NIE direkt auf main arbeiten**
   - Immer Feature Branch erstellen
   - Main bleibt immer sauber

2. **Regelmäßig committen**
   - Nach jedem logischen Schritt
   - Nicht alles auf einmal

3. **Kleine Branches**
   - 1 Feature = 1 Branch
   - Nicht alles in einem Branch

4. **Immer testen**
   - Nach jedem Commit
   - Vor jedem Merge

## Hilfe

- **Status prüfen:** `./git-check-script.sh`
- **Alle Branches sehen:** `git branch`
- **Commits sehen:** `git log --oneline`
- **Zurück zu Main:** `git checkout main`

---

**Viel Erfolg! 🎯**

