# Git-Workflow für KI-Entwicklung - Einfach erklärt 🎯

## Das Problem (warum wir das brauchen)

### Was passiert ohne Git-Branches:
```
Du: "Mach Feature X"
KI: *macht Feature X + Y + Z + ändert alles um*
Du: "Das ist falsch!"
KI: *versucht zu fixen, macht es noch schlimmer*
Du: *verloren, weiß nicht mehr was funktioniert*
```

### Was passiert MIT Git-Branches:
```
Du: "Mach Feature X"
KI: *macht Feature X auf Branch "feature/x"*
Du: "Das ist falsch!"
Du: *löscht Branch, geht zurück zu main*
Du: "Versuch es nochmal"
KI: *macht Feature X neu, diesmal richtig*
```

## Die Lösung: Git Branches = Sicherheitsnetz

### Einfach erklärt:

**Stell dir vor:**
- `main` = Dein **sauberes, funktionierendes Projekt** (wie ein Foto)
- `feature/xyz` = Ein **Experiment** (wie eine Kopie zum Testen)

**Wenn das Experiment schief geht:**
- Du löschst einfach die Kopie
- Dein Original (`main`) bleibt unverändert
- Du kannst neu starten

**Wenn das Experiment funktioniert:**
- Du kopierst die Änderungen zurück zu `main`
- Jetzt ist `main` besser als vorher

## Wie funktioniert das praktisch?

### Schritt 1: Aktuellen Stand sichern (Commit)

Bevor du etwas Neues machst, speichere den aktuellen Stand:

```bash
# 1. Prüfe was geändert wurde
git status

# 2. Füge alle Änderungen hinzu
git add .

# 3. Speichere mit einer Nachricht
git commit -m "feat: Context7 MCP Integration abgeschlossen"
```

**Was passiert:**
- Git macht ein "Foto" von deinem Projekt
- Du kannst jederzeit zu diesem Foto zurück

### Schritt 2: Neuen Branch erstellen (Experiment starten)

```bash
# 1. Stelle sicher, dass du auf main bist
git checkout main

# 2. Hole neueste Änderungen (falls du mit anderen arbeitest)
git pull origin main

# 3. Erstelle neuen Branch für dein Feature
git checkout -b feature/neues-feature
```

**Was passiert:**
- Du erstellst eine Kopie von `main`
- Du arbeitest jetzt auf dieser Kopie
- `main` bleibt unverändert

### Schritt 3: Arbeiten auf dem Branch

Jetzt kannst du:
- Code ändern
- Mit KI experimentieren
- Alles testen
- **Ohne Angst, dass main kaputt geht**

### Schritt 4a: Wenn es funktioniert → Merge

```bash
# 1. Zurück zu main
git checkout main

# 2. Änderungen vom Branch übernehmen
git merge feature/neues-feature

# 3. Branch löschen (nicht mehr nötig)
git branch -d feature/neues-feature
```

### Schritt 4b: Wenn es schief geht → Branch löschen

```bash
# 1. Zurück zu main
git checkout main

# 2. Branch löschen (ohne zu mergen)
git branch -D feature/neues-feature
```

**Was passiert:**
- Branch wird gelöscht
- Alle Änderungen sind weg
- `main` ist unverändert
- Du kannst neu starten

## Praktisches Beispiel: KI halluziniert

### Situation:
Du willst ein neues Feature: "User-Profile erweitern"

### Ohne Branches (schlecht):
```bash
# KI ändert alles
# Du merkst: Das ist falsch!
# Du weißt nicht mehr, was funktioniert hat
# Du musst alles manuell zurückändern
```

### Mit Branches (gut):
```bash
# 1. Branch erstellen
git checkout -b feature/user-profile-erweitern

# 2. KI macht Änderungen
# 3. Du merkst: Das ist falsch!

# 4. Zurück zu main (sauberer Stand)
git checkout main

# 5. Branch löschen
git branch -D feature/user-profile-erweitern

# 6. Neu starten
git checkout -b feature/user-profile-erweitern-v2
# KI macht es nochmal, diesmal richtig
```

## Workflow für KI-Entwicklung

### Täglicher Workflow:

```bash
# MORGENS: Neuen Branch für heute erstellen
git checkout main
git pull origin main
git checkout -b feature/heute-arbeit

# WÄHREND DER ARBEIT: Regelmäßig committen
git add .
git commit -m "feat: Schritt 1 gemacht"

# ABENDS: Entscheidung
# Option A: Funktioniert → Merge
git checkout main
git merge feature/heute-arbeit
git branch -d feature/heute-arbeit

# Option B: Funktioniert nicht → Löschen
git checkout main
git branch -D feature/heute-arbeit
```

## Wichtige Regeln

### ✅ DO's:
1. **Immer auf Branch arbeiten** (nie direkt auf `main`)
2. **Regelmäßig committen** (jede logische Einheit)
3. **Kleine Branches** (1 Feature = 1 Branch)
4. **Sinnvolle Namen** (`feature/xyz`, nicht `test`)

### ❌ DON'Ts:
1. **Nie direkt auf `main` committen** (außer Hotfixes)
2. **Keine großen Branches** (nicht alles auf einmal)
3. **Nicht vergessen zu committen** (sonst verlierst du Arbeit)

## Praktische Befehle (Cheat Sheet)

```bash
# Status prüfen
git status

# Alle Änderungen hinzufügen
git add .

# Committen
git commit -m "feat: was du gemacht hast"

# Branch erstellen
git checkout -b feature/name

# Branch wechseln
git checkout main
git checkout feature/name

# Branch löschen
git branch -d feature/name  # sicher (nur wenn gemerged)
git branch -D feature/name # forciert (auch wenn nicht gemerged)

# Änderungen vom Branch zu main bringen
git checkout main
git merge feature/name

# Alle Branches sehen
git branch

# Aktuellen Branch sehen
git branch --show-current
```

## Beispiel: Dein aktuelles Projekt

Du hast gerade Context7 MCP integriert. So hättest du es mit Branches gemacht:

```bash
# 1. Branch erstellen
git checkout -b feature/context7-mcp-integration

# 2. Änderungen machen (was wir gerade gemacht haben)
# - mcp.ts anpassen
# - Chat.tsx anpassen
# - etc.

# 3. Committen
git add .
git commit -m "feat: Context7 MCP Integration"

# 4. Testen
# - Funktioniert es? → Merge
# - Funktioniert nicht? → Branch löschen, neu starten

# 5. Wenn funktioniert:
git checkout main
git merge feature/context7-mcp-integration
git branch -d feature/context7-mcp-integration
```

## Zusammenfassung

**Git Branches = Sicherheitsnetz für KI-Entwicklung**

- **main** = Dein sauberer, funktionierender Code
- **feature/xyz** = Experimente, die schief gehen können
- **Wenn schief geht** → Branch löschen, neu starten
- **Wenn funktioniert** → Branch zu main mergen

**Das Ergebnis:**
- Du verlierst nie funktionierenden Code
- Du kannst experimentieren ohne Angst
- Du kannst jederzeit zurück
- KI kann halluzinieren, ohne dass alles kaputt geht

---

**Nächster Schritt:** Lass uns das jetzt praktisch umsetzen! 🚀

