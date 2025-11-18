#!/bin/bash

# Database Setup Script für Supabase
# Führt das komplette Schema aus

echo "🚀 Ungecutted AI Platform - Database Setup"
echo "=========================================="
echo ""

# Prüfe ob Schema-File existiert
SCHEMA_FILE="$(dirname "$0")/schema_complete.sql"

if [ ! -f "$SCHEMA_FILE" ]; then
    echo "❌ Schema-File nicht gefunden: $SCHEMA_FILE"
    exit 1
fi

echo "📄 Schema-File gefunden: $SCHEMA_FILE"
echo "   Größe: $(du -h "$SCHEMA_FILE" | cut -f1)"
echo ""

# Zeige Schema-Inhalt
echo "📋 Schema wird angezeigt..."
echo ""
echo "════════════════════════════════════════════════════════════════════════"
echo "KOPIERE DEN FOLGENDEN INHALT:"
echo "════════════════════════════════════════════════════════════════════════"
echo ""
cat "$SCHEMA_FILE"
echo ""
echo "════════════════════════════════════════════════════════════════════════"
echo ""

echo "📝 Nächste Schritte:"
echo "   1. Gehe zu: https://supabase.com/dashboard"
echo "   2. Wähle dein Projekt"
echo "   3. Öffne 'SQL Editor' (linkes Menü)"
echo "   4. Klicke auf 'New query'"
echo "   5. Kopiere den obigen Schema-Inhalt"
echo "   6. Füge ihn in den SQL Editor ein"
echo "   7. Klicke auf 'Run' oder drücke Cmd/Ctrl + Enter"
echo ""
echo "✅ Nach dem Ausführen:"
echo "   - Prüfe ob alle 22 Tabellen erstellt wurden"
echo "   - Erstelle Admin-User:"
echo "     UPDATE user_profiles SET role = 'admin' WHERE id = 'deine_user_id';"
echo ""

