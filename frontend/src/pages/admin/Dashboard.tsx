import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { getPlatformStats } from '../../services/admin'
import { supabase } from '../../services/supabase'
import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'

export default function AdminDashboard() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalModules: 0,
    totalMessages: 0,
    activeSubscriptions: 0,
    pendingFlags: 0,
  })
  const [conversations, setConversations] = useState<any[]>([])
  const [conversationsLoading, setConversationsLoading] = useState(true)

  useEffect(() => {
    loadStats()
    if (user?.id) {
      loadConversations()
    }
  }, [user])

  const loadStats = async () => {
    const data = await getPlatformStats()
    setStats({
      ...stats,
      ...data,
      activeSubscriptions: data.activeSubscriptions || 0,
      pendingFlags: data.pendingFlags || 0,
    })
  }

  const loadConversations = async () => {
    if (!user?.id) return
    
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(6)

      if (error) throw error
      setConversations(data || [])
    } catch (error) {
      console.error('Fehler beim Laden der Gespräche:', error)
    } finally {
      setConversationsLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <Layout space="admin">
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 text-slate-950">
        {/* Top-Bar */}
        <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-slate-50 shadow-md shadow-slate-900/20">
                <span className="text-sm font-semibold tracking-tight">UA</span>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Ungecutted AI
        </div>
                <div className="text-sm font-semibold text-slate-900">
                  Mission Dashboard
            </div>
          </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-medium text-slate-600">
                  {user?.email || profile?.email || 'Admin'}
                </span>
                <span className="text-[11px] text-emerald-500">
                  Verbunden • Jarvis bereit
                </span>
          </div>
              <button
                onClick={handleLogout}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                Abmelden
              </button>
            </div>
          </div>
        </header>

        {/* Hauptinhalt */}
        <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
          {/* Hero / Überblick */}
          <section className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)] items-stretch">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)]">
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-slate-900/5 blur-3xl" />
                <div className="absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-slate-900/5 blur-3xl" />
            </div>
              <div className="relative z-10 flex h-full flex-col justify-between gap-4">
                <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-100 px-3 py-1 shadow-sm shadow-slate-900/30">
  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)] animate-pulse" />
  JARVIS • PROJEKT CO‑PILOT
</p>
                  <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                    Willkommen im Ungecutted AI Command Center.
                  </h1>
                  <p className="mt-2 text-sm text-slate-500 max-w-xl">
                    Hier steuerst du alles: Podcast‑Ideen, Episoden‑Themen, Tasks und Jarvis als deinen persönlichen Super‑Assistenten, der das Projekt aktiv voranbringt.
                  </p>
          </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate('/admin/chat')}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-slate-50 shadow-md shadow-slate-900/25 hover:bg-slate-800 transition-colors"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-50 text-[11px] text-slate-900">
                      ✦
                    </span>
                    Jarvis starten
                  </button>
                  <button
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-default"
                    disabled
                  >
                    Folgen & Themen (bald)
                  </button>
            </div>
          </div>
            </div>

            {/* Status / Schnellübersicht */}
            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600">
                    Systemstatus
                  </span>
                  <span className="text-[11px] rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-600 border border-emerald-100">
                    Live
                  </span>
          </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-500">
                  <li className="flex items-center justify-between">
                    <span>Supabase‑Backend</span>
                    <span className="text-emerald-600">Online</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>MCP • Context 7</span>
                    <span className="text-emerald-600">Bereit</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Ungecutted UI</span>
                    <span className="text-slate-700">v1 • Prototype</span>
                  </li>
                </ul>
        </div>

              <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-600">
                    Schnellaktionen
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => navigate('/admin/chat')}
                    className="flex flex-col items-start rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 hover:bg-slate-100 transition-colors"
                  >
                    <span className="mb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                      Jarvis
                    </span>
                    <span className="text-slate-700">
                      Neue Idee mit Jarvis brainstormen
                    </span>
                  </button>
                  <button
                    className="flex flex-col items-start rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-2 text-slate-400 cursor-default"
                    disabled
                  >
                    <span className="mb-1 text-[10px] font-semibold uppercase tracking-[0.15em]">
                      Folgen
                    </span>
                    <span>Folgen‑Board (kommt als nächstes)</span>
                  </button>
            </div>
            </div>
            </div>
          </section>

          {/* Letzte Gespräche & Preview‑Sektion */}
          <section className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)] items-start">
            <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Letzte Jarvis‑Sessions
                </h2>
                <span className="text-[11px] text-slate-400">
                  {conversationsLoading ? 'Lädt…' : `${conversations.length} Konversationen`}
                </span>
            </div>
              {conversationsLoading ? (
                <div className="py-6 text-xs text-slate-400">Konversationen werden geladen…</div>
              ) : conversations.length === 0 ? (
                <div className="py-6 text-xs text-slate-400">
                  Noch keine Gespräche vorhanden. Starte deine erste Session mit Jarvis.
            </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => navigate(`/admin/chat?conversation=${conv.id}`)}
                      className="flex flex-col items-start rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-left text-xs hover:bg-slate-100 transition-colors"
          >
                      <span className="mb-1 text-[11px] font-medium text-slate-700 truncate w-full">
                        {conv.title || 'Unbenanntes Gespräch'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(conv.created_at).toLocaleString('de-DE')}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <h2 className="mb-2 text-sm font-semibold text-slate-900">
                Ungecutted AI Spaces (Preview)
              </h2>
              <p className="mb-3 text-xs text-slate-500">
                Hier werden später eigene Bereiche für Folgen‑Themen, Notizen und Tasks entstehen.
                Jarvis kann dann direkt auf dieses Projekt‑Gedächtnis zugreifen.
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-slate-900" />
                  <span>„Folgen & Themen" – Episoden, Staffeln, Ideen und Status.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-slate-900" />
                  <span>„Jarvis" – dein Super‑Agent mit Zugriff auf dieses Wissen.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-slate-900" />
                  <span>„Tasks & Notes" – To‑Dos, Shownotes, Content‑Snippets.</span>
                </li>
              </ul>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  )
}
