# Git Workflow - Revisionssicher bauen

## Überblick

Dieses Projekt nutzt **Trunk-Based Development** mit Feature-Branches für revisionssichere Entwicklung.

## Branch-Strategie

### Main Branch (`main` / `trunk`)
- **Produktions-ready Code**
- Immer deploybar
- Nur mergen nach Code-Review
- Geschützter Branch (keine direkten Commits)

### Feature Branches (`feature/*`)
- Für neue Features
- Kurzlebig (1-3 Tage max)
- Vom `main` Branch erstellen
- Nach Merge löschen

### Hotfix Branches (`hotfix/*`)
- Für dringende Bugfixes in Produktion
- Vom `main` Branch erstellen
- Direkt in `main` mergen

## Branch-Namenskonventionen

```
feature/admin-dashboard-design
feature/context7-mcp-integration
bugfix/login-redirect-issue
hotfix/critical-auth-bug
refactor/dashboard-components
chore/update-dependencies
```

## Workflow

### 1. Feature Branch erstellen

```bash
# Auf main Branch sein und aktuell halten
git checkout main
git pull origin main

# Neuen Feature Branch erstellen
git checkout -b feature/mein-feature-name

# Feature entwickeln...
git add .
git commit -m "feat: beschreibung des features"
```

### 2. Commit-Messages (Conventional Commits)

**Format:** `<type>(<scope>): <subject>`

**Types:**
- `feat`: Neue Funktion
- `fix`: Bugfix
- `docs`: Dokumentation
- `style`: Formatierung (keine Code-Änderung)
- `refactor`: Code-Refactoring
- `test`: Tests hinzufügen/ändern
- `chore`: Wartungsarbeiten

**Beispiele:**
```
feat(admin): implement admin dashboard design
fix(auth): resolve login redirect issue
docs(readme): update installation instructions
refactor(components): simplify dashboard layout
```

### 3. Push und Pull Request

```bash
# Feature Branch pushen
git push origin feature/mein-feature-name

# Pull Request auf GitHub/GitLab erstellen
# - Beschreibung hinzufügen
# - Code-Review anfordern
# - CI/CD Tests prüfen
```

### 4. Merge in Main

```bash
# Nach Code-Review und Approvals:
git checkout main
git pull origin main
git merge feature/mein-feature-name

# Oder über Pull Request UI mergen

# Push
git push origin main

# Feature Branch löschen
git branch -d feature/mein-feature-name
git push origin --delete feature/mein-feature-name
```

## Regeln

### ✅ DO's

- **Kleine, häufige Commits** (jede logische Einheit)
- **Sinnvolle Commit-Messages** (Conventional Commits)
- **Regelmäßig pushen** (mindestens täglich)
- **Code-Review** vor Merge
- **Tests** vor Commit
- **`.gitignore` beachten** (keine Secrets committen)

### ❌ DON'Ts

- **Keine großen Commits** (alles auf einmal)
- **Keine Secrets** in Code/Git (API-Keys, Passwörter)
- **Kein Force-Push** auf `main`
- **Keine direkten Commits** auf `main`
- **Keine Merge-Conflicts** ungelöst lassen

## Environment Variables

**WICHTIG:** Diese Dateien NIE committen:
- `.env`
- `.env.local`
- `.env.production`
- Alle Dateien mit API-Keys oder Secrets

**Stattdessen:**
- `.env.example` erstellen (ohne echte Werte)
- Dokumentation für benötigte Variablen
- Secrets über GitHub Secrets (für CI/CD)

## Beispiel-Workflow

### Feature: Context7 MCP Integration

```bash
# 1. Branch erstellen
git checkout main
git pull origin main
git checkout -b feature/context7-mcp-integration

# 2. Entwickeln
# ... Code-Änderungen ...

# 3. Commits
git add frontend/src/services/mcp.ts
git commit -m "feat(mcp): integrate Context7 API"

git add .gitignore
git commit -m "chore(git): add Context7 API key to gitignore"

# 4. Push
git push origin feature/context7-mcp-integration

# 5. Pull Request erstellen auf GitHub

# 6. Nach Review: Merge
git checkout main
git merge feature/context7-mcp-integration
git push origin main

# 7. Cleanup
git branch -d feature/context7-mcp-integration
```

## Troubleshooting

### Merge-Conflicts

```bash
# Conflicts beheben
git checkout feature/mein-feature
git merge main

# Conflicts in Dateien lösen
# Dann:
git add .
git commit -m "merge: resolve conflicts with main"
```

### Versehentlich auf main committed

```bash
# Neuen Branch vom aktuellen Stand erstellen
git checkout -b feature/retten-von-main
git checkout main
git reset --hard origin/main
git checkout feature/retten-von-main
```

## Git-Konfiguration

### User konfigurieren

```bash
git config --global user.name "Dein Name"
git config --global user.email "deine@email.com"
```

### Standard Branch Name

```bash
git config --global init.defaultBranch main
```

## Zusammenfassung

- **Trunk-Based Development** für schnelle Iteration
- **Feature-Branches** für isolierte Entwicklung
- **Conventional Commits** für klare History
- **Code-Review** vor jedem Merge
- **Kleine, häufige Commits** für bessere Nachvollziehbarkeit

