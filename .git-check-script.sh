#!/bin/bash
# Git Check Script - Prüft ob du auf dem richtigen Weg bist
# Nutzung: ./git-check-script.sh

echo "🔍 Git System Check"
echo "==================="
echo ""

# Check 1: Bist du auf einem Feature Branch?
current_branch=$(git branch --show-current)
if [ "$current_branch" = "main" ]; then
    echo "⚠️  WARNUNG: Du bist auf 'main' Branch!"
    echo "   → Erstelle einen Feature Branch für deine Arbeit"
    echo "   → git checkout -b feature/mein-feature"
    echo ""
else
    echo "✅ Du bist auf Branch: $current_branch"
    echo ""
fi

# Check 2: Gibt es uncommitted Änderungen?
if [ -n "$(git status --porcelain)" ]; then
    echo "📝 Uncommitted Änderungen gefunden:"
    git status --short
    echo ""
    echo "💡 Tipp: Committe regelmäßig deine Änderungen"
    echo "   → git add ."
    echo "   → git commit -m 'feat: was du gemacht hast'"
    echo ""
else
    echo "✅ Keine uncommitted Änderungen"
    echo ""
fi

# Check 3: Frontend kompiliert?
if [ -d "frontend" ]; then
    echo "🔨 Prüfe Frontend Build..."
    cd frontend
    if npm run build > /dev/null 2>&1; then
        echo "✅ Frontend kompiliert ohne Fehler"
    else
        echo "❌ Frontend Build fehlgeschlagen!"
        echo "   → Prüfe die Fehler oben"
        echo "   → Fix die Fehler bevor du weiter machst"
    fi
    cd ..
    echo ""
fi

# Check 4: Letzte Commits
echo "📚 Letzte 3 Commits:"
git log --oneline -3
echo ""

# Check 5: Branch Status
echo "🌿 Branch Status:"
if [ "$current_branch" != "main" ]; then
    commits_ahead=$(git rev-list --count main..$current_branch 2>/dev/null || echo "0")
    if [ "$commits_ahead" -gt 0 ]; then
        echo "   → $commits_ahead Commits vor main"
    fi
fi
echo ""

echo "✅ Check abgeschlossen!"
echo ""
echo "💡 Nächste Schritte:"
if [ "$current_branch" = "main" ]; then
    echo "   1. Erstelle Feature Branch: git checkout -b feature/mein-feature"
else
    echo "   1. Arbeite weiter auf: $current_branch"
    echo "   2. Committe regelmäßig: git add . && git commit -m 'feat: ...'"
    echo "   3. Wenn fertig: git checkout main && git merge $current_branch"
fi
echo ""

