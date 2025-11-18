import { useState, useEffect } from 'react'
import { getAIProfile } from '../../services/ai'
import { supabase } from '../../services/supabase'
import type { AIProfile } from '../../services/ai'
import Layout from '../../components/Layout'

export default function AIConfigPage() {
  const [adminProfile, setAdminProfile] = useState<AIProfile | null>(null)
  const [memberProfile, setMemberProfile] = useState<AIProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfiles()
  }, [])

  const loadProfiles = async () => {
    setLoading(true)
    const [admin, member] = await Promise.all([
      getAIProfile('admin'),
      getAIProfile('member'),
    ])
    setAdminProfile(admin)
    setMemberProfile(member)
    setLoading(false)
  }

  const handleUpdateProfile = async (
    botType: 'admin' | 'member',
    updates: Partial<AIProfile>
  ) => {
    const { error } = await supabase
      .from('ai_profiles')
      .update(updates)
      .eq('bot_type', botType)

    if (!error) {
      await loadProfiles()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 p-8">
        <div className="text-center">Lädt...</div>
      </div>
    )
  }

  return (
    <Layout space="admin">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">AI-Konfiguration</h1>

        <div className="grid gap-6 md:grid-cols-2">
          {adminProfile && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Admin-Bot (Jarvis)</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    System Prompt
                  </label>
                  <textarea
                    value={adminProfile.system_prompt}
                    onChange={(e) =>
                      handleUpdateProfile('admin', { system_prompt: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
                    rows={6}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Model</label>
                  <input
                    type="text"
                    value={adminProfile.model}
                    onChange={(e) => handleUpdateProfile('admin', { model: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={adminProfile.tools_enabled}
                    onChange={(e) =>
                      handleUpdateProfile('admin', { tools_enabled: e.target.checked })
                    }
                    className="rounded border-slate-200"
                  />
                  <label className="text-sm text-slate-700">Tools enabled</label>
                </div>
              </div>
            </div>
          )}

          {memberProfile && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Member-Bot</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    System Prompt
                  </label>
                  <textarea
                    value={memberProfile.system_prompt}
                    onChange={(e) =>
                      handleUpdateProfile('member', { system_prompt: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
                    rows={6}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Model</label>
                  <input
                    type="text"
                    value={memberProfile.model}
                    onChange={(e) => handleUpdateProfile('member', { model: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={memberProfile.rag_enabled}
                    onChange={(e) =>
                      handleUpdateProfile('member', { rag_enabled: e.target.checked })
                    }
                    className="rounded border-slate-200"
                  />
                  <label className="text-sm text-slate-700">RAG enabled</label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

