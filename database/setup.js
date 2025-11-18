/**
 * Database Setup Script
 * Führt das komplette Schema in Supabase aus
 * 
 * Usage: node database/setup.js
 * 
 * Benötigt: SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY in .env
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import * as dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env from project root
dotenv.config({ path: join(__dirname, '..', 'frontend', '.env') })

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Fehler: SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY müssen gesetzt sein!')
  console.log('\nErstelle eine .env Datei im frontend Ordner mit:')
  console.log('VITE_SUPABASE_URL=deine_url')
  console.log('SUPABASE_SERVICE_ROLE_KEY=dein_service_role_key')
  console.log('\nOder setze die Umgebungsvariablen direkt.')
  process.exit(1)
}

// Verwende Service Role Key für Admin-Operationen
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function setupDatabase() {
  console.log('🚀 Starte Datenbank-Setup...\n')

  try {
    // Lese Schema-File
    const schemaPath = join(__dirname, 'schema_complete.sql')
    const schema = readFileSync(schemaPath, 'utf-8')

    console.log('📄 Schema-Datei geladen\n')

    // Teile SQL in einzelne Statements (grober Ansatz)
    // Supabase kann das ganze File auf einmal verarbeiten
    console.log('⚙️  Führe Schema aus...\n')

    // Führe Schema aus
    const { data, error } = await supabase.rpc('exec_sql', { sql: schema })

    if (error) {
      // Fallback: Versuche direkt über REST API
      console.log('⚠️  RPC nicht verfügbar, versuche alternativen Weg...\n')
      
      // Für Supabase müssen wir das Schema in den SQL Editor kopieren
      // oder über die Management API ausführen
      console.log('📋 Bitte führe das Schema manuell aus:')
      console.log('   1. Gehe zu: https://supabase.com/dashboard')
      console.log('   2. Öffne den SQL Editor')
      console.log('   3. Kopiere den Inhalt von database/schema_complete.sql')
      console.log('   4. Füge ihn ein und klicke auf "Run"\n')
      
      // Zeige das Schema an
      console.log('📄 Schema-Inhalt:\n')
      console.log('─'.repeat(80))
      console.log(schema.substring(0, 500) + '...\n')
      console.log('─'.repeat(80))
      console.log('\n✅ Schema-Datei ist bereit: database/schema_complete.sql')
      console.log('   Führe es manuell in Supabase aus.\n')
      
      return
    }

    console.log('✅ Schema erfolgreich ausgeführt!\n')

    // Prüfe ob Tabellen erstellt wurden
    console.log('🔍 Prüfe erstellte Tabellen...\n')
    
    const tables = [
      'user_profiles',
      'subscription_plans',
      'subscriptions',
      'courses',
      'modules',
      'lessons',
      'community_channels',
      'ai_sessions',
      'podcast_episodes',
      'achievements'
    ]

    for (const table of tables) {
      const { data: tableData, error: tableError } = await supabase
        .from(table)
        .select('*')
        .limit(1)

      if (tableError && tableError.code !== 'PGRST116') {
        console.log(`⚠️  Tabelle ${table}: ${tableError.message}`)
      } else {
        console.log(`✅ Tabelle ${table}: OK`)
      }
    }

    console.log('\n🎉 Datenbank-Setup abgeschlossen!')
    console.log('\n📝 Nächste Schritte:')
    console.log('   1. Erstelle einen Admin-User:')
    console.log('      UPDATE user_profiles SET role = \'admin\' WHERE id = \'deine_user_id\';')
    console.log('   2. Teste die App: npm run dev')

  } catch (error) {
    console.error('❌ Fehler beim Setup:', error.message)
    console.log('\n📋 Bitte führe das Schema manuell aus:')
    console.log('   1. Gehe zu: https://supabase.com/dashboard')
    console.log('   2. Öffne den SQL Editor')
    console.log('   3. Kopiere den Inhalt von database/schema_complete.sql')
    console.log('   4. Füge ihn ein und klicke auf "Run"\n')
  }
}

setupDatabase()

