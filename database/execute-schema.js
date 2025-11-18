/**
 * Execute Database Schema in Supabase
 * Versucht das Schema direkt über Supabase auszuführen
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import * as dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env
dotenv.config({ path: join(__dirname, '..', 'frontend', '.env') })

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl) {
  console.error('❌ VITE_SUPABASE_URL nicht gefunden in .env')
  process.exit(1)
}

console.log('🔗 Verbinde mit Supabase...')
console.log(`   URL: ${supabaseUrl.substring(0, 30)}...\n`)

// Verwende Service Role Key falls vorhanden, sonst Anon Key
const supabaseKey = supabaseServiceKey || process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseKey) {
  console.error('❌ Kein Supabase Key gefunden!')
  console.log('\n📝 Bitte füge zu frontend/.env hinzu:')
  console.log('   VITE_SUPABASE_URL=deine_url')
  console.log('   VITE_SUPABASE_ANON_KEY=dein_anon_key')
  console.log('   SUPABASE_SERVICE_ROLE_KEY=dein_service_role_key (optional, für Admin-Operationen)\n')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function executeSchema() {
  try {
    // Lese Schema
    const schemaPath = join(__dirname, 'schema_complete.sql')
    const schema = readFileSync(schemaPath, 'utf-8')

    console.log('📄 Schema geladen (' + (schema.length / 1024).toFixed(2) + ' KB)\n')

    // Supabase JS Client kann SQL nicht direkt ausführen
    // Wir müssen es über den SQL Editor machen oder eine Edge Function verwenden
    // Für jetzt: Zeige Anleitung und prüfe Verbindung

    console.log('🔍 Prüfe Supabase-Verbindung...\n')

    // Teste Verbindung
    const { data: testData, error: testError } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1)

    if (testError && testError.code === '42P01') {
      console.log('✅ Verbindung erfolgreich!')
      console.log('   Tabelle user_profiles existiert noch nicht (erwartet)\n')
    } else if (testError) {
      console.log('⚠️  Verbindung OK, aber:', testError.message)
    } else {
      console.log('✅ Verbindung erfolgreich!')
      console.log('   Einige Tabellen existieren bereits\n')
    }

    console.log('📋 WICHTIG: SQL kann nicht direkt über den Client ausgeführt werden.')
    console.log('   Bitte führe das Schema manuell in Supabase aus:\n')
    console.log('   1. Gehe zu: https://supabase.com/dashboard')
    console.log('   2. Wähle dein Projekt')
    console.log('   3. Öffne "SQL Editor" (linkes Menü)')
    console.log('   4. Klicke auf "New query"')
    console.log('   5. Kopiere den Inhalt von: database/schema_complete.sql')
    console.log('   6. Füge ihn ein und klicke auf "Run" (oder Cmd/Ctrl + Enter)\n')

    // Zeige Schema-Inhalt zum Kopieren
    console.log('═'.repeat(80))
    console.log('SCHEMA-INHALT (kopiere alles ab hier):')
    console.log('═'.repeat(80))
    console.log(schema)
    console.log('═'.repeat(80))
    console.log('\n✅ Nach dem Ausführen:')
    console.log('   1. Prüfe ob alle 22 Tabellen erstellt wurden')
    console.log('   2. Erstelle Admin-User:')
    console.log('      UPDATE user_profiles SET role = \'admin\' WHERE id = \'deine_user_id\';')
    console.log('   3. Teste die App\n')

  } catch (error) {
    console.error('❌ Fehler:', error.message)
    console.log('\n📋 Bitte führe das Schema manuell in Supabase aus.')
  }
}

executeSchema()

