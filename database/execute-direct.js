/**
 * Execute Schema directly in Supabase
 * Versucht das Schema über die Supabase Management API auszuführen
 */

import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import * as dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env
dotenv.config({ path: join(__dirname, '..', 'frontend', '.env') })

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl) {
  console.error('❌ VITE_SUPABASE_URL nicht gefunden!')
  process.exit(1)
}

console.log('🔗 Verbinde mit Supabase...')
console.log(`   Projekt: ${supabaseUrl}\n`)

// Lese Schema
const schemaPath = join(__dirname, 'schema_complete.sql')
const schema = readFileSync(schemaPath, 'utf-8')

console.log('📄 Schema geladen (' + (schema.length / 1024).toFixed(2) + ' KB)\n')

if (!supabaseServiceKey) {
  console.log('⚠️  SUPABASE_SERVICE_ROLE_KEY nicht gefunden.')
  console.log('   Für automatisches Setup benötigst du den Service Role Key.\n')
  console.log('📋 Bitte führe das Schema manuell aus:\n')
  console.log('   1. Gehe zu: https://supabase.com/dashboard')
  console.log('   2. Wähle dein Projekt')
  console.log('   3. Öffne "SQL Editor"')
  console.log('   4. Klicke auf "New query"')
  console.log('   5. Kopiere den Inhalt von: database/schema_complete.sql')
  console.log('   6. Füge ihn ein und klicke auf "Run"\n')
  console.log('📄 Schema-Inhalt:\n')
  console.log('─'.repeat(80))
  console.log(schema)
  console.log('─'.repeat(80))
  process.exit(0)
}

// Versuche Schema über Management API auszuführen
async function executeViaAPI() {
  try {
    console.log('⚙️  Versuche Schema über Management API auszuführen...\n')
    
    // Supabase Management API Endpoint für SQL Execution
    const projectRef = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1]
    
    if (!projectRef) {
      throw new Error('Konnte Projekt-Referenz nicht extrahieren')
    }

    const apiUrl = `https://api.supabase.com/v1/projects/${projectRef}/database/query`
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: schema
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API Error: ${response.status} - ${errorText}`)
    }

    const result = await response.json()
    console.log('✅ Schema erfolgreich ausgeführt!\n')
    console.log('📊 Ergebnis:', result)
    
  } catch (error) {
    console.error('❌ Fehler beim Ausführen:', error.message)
    console.log('\n📋 Bitte führe das Schema manuell aus:')
    console.log('   1. Gehe zu: https://supabase.com/dashboard')
    console.log('   2. Öffne "SQL Editor"')
    console.log('   3. Kopiere den Inhalt von: database/schema_complete.sql')
    console.log('   4. Füge ihn ein und klicke auf "Run"\n')
  }
}

// Versuche es
executeViaAPI()

