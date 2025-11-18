/**
 * Database Setup - Zeigt Schema an
 * Da SQL nicht direkt über Supabase Client ausgeführt werden kann,
 * zeigen wir das Schema an, damit du es in den SQL Editor kopieren kannst
 */

import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const schemaPath = join(__dirname, 'schema_complete.sql')

try {
  const schema = readFileSync(schemaPath, 'utf-8')
  
  console.log('\n🚀 DATENBANK-SETUP - Ungecutted AI Platform\n')
  console.log('═'.repeat(80))
  console.log('SCHRITT 1: Gehe zu deinem Supabase-Projekt')
  console.log('   → https://supabase.com/dashboard\n')
  console.log('SCHRITT 2: Öffne den SQL Editor')
  console.log('   → Im linken Menü auf "SQL Editor" klicken\n')
  console.log('SCHRITT 3: Erstelle eine neue Query')
  console.log('   → Klicke auf "New query"\n')
  console.log('SCHRITT 4: Kopiere das folgende Schema und füge es ein')
  console.log('   → Dann "Run" klicken oder Cmd/Ctrl + Enter drücken\n')
  console.log('═'.repeat(80))
  console.log('\n📄 SCHEMA (kopiere alles):\n')
  console.log('─'.repeat(80))
  console.log(schema)
  console.log('─'.repeat(80))
  console.log('\n✅ Nach dem Ausführen:')
  console.log('   1. Prüfe ob alle 22 Tabellen erstellt wurden')
  console.log('   2. Erstelle Admin-User:')
  console.log('      UPDATE user_profiles SET role = \'admin\' WHERE id = \'deine_user_id\';')
  console.log('   3. Teste die App: cd frontend && npm run dev\n')
  
} catch (error) {
  console.error('❌ Fehler beim Lesen des Schema-Files:', error.message)
  process.exit(1)
}

