/**
 * Einfaches Setup-Script
 * Zeigt das Schema an und gibt Anweisungen
 */

import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const schemaPath = join(__dirname, 'schema_complete.sql')
const schema = readFileSync(schemaPath, 'utf-8')

console.log('📋 Supabase Database Setup\n')
console.log('═'.repeat(80))
console.log('SCHRITT 1: Gehe zu deinem Supabase-Projekt')
console.log('   → https://supabase.com/dashboard\n')
console.log('SCHRITT 2: Öffne den SQL Editor')
console.log('   → Im linken Menü auf "SQL Editor" klicken\n')
console.log('SCHRITT 3: Kopiere das Schema')
console.log('   → Datei: database/schema_complete.sql\n')
console.log('SCHRITT 4: Führe es aus')
console.log('   → Einfügen, dann "Run" klicken oder Cmd/Ctrl + Enter\n')
console.log('═'.repeat(80))
console.log('\n📄 Schema ist bereit in: database/schema_complete.sql')
console.log(`   Größe: ${(schema.length / 1024).toFixed(2)} KB`)
console.log(`   Zeilen: ${schema.split('\n').length}\n`)

// Zeige erste 20 Zeilen als Preview
console.log('📋 Schema-Preview (erste 30 Zeilen):\n')
console.log('─'.repeat(80))
const lines = schema.split('\n').slice(0, 30)
lines.forEach((line, i) => {
  console.log(`${String(i + 1).padStart(3, ' ')} | ${line}`)
})
console.log('─'.repeat(80))
console.log('   ... (weitere Zeilen)\n')

console.log('✅ Nach dem Ausführen:')
console.log('   1. Prüfe ob alle Tabellen erstellt wurden')
console.log('   2. Erstelle Admin-User:')
console.log('      UPDATE user_profiles SET role = \'admin\' WHERE id = \'deine_user_id\';')
console.log('   3. Starte die App: cd frontend && npm run dev\n')

