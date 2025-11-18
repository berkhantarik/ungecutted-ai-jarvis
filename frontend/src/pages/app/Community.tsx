import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import {
  getChannels,
  getThreads,
  getMessages,
  sendMessage,
  createThread,
} from '../../services/community'
import type { CommunityChannel, CommunityThread, CommunityMessage } from '../../services/community'
import Layout from '../../components/Layout'

export default function CommunityPage() {
  const { user } = useAuth()
  const [channels, setChannels] = useState<CommunityChannel[]>([])
  const [selectedChannel, setSelectedChannel] = useState<CommunityChannel | null>(null)
  const [threads, setThreads] = useState<CommunityThread[]>([])
  const [selectedThread, setSelectedThread] = useState<CommunityThread | null>(null)
  const [messages, setMessages] = useState<CommunityMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadChannels()
  }, [])

  useEffect(() => {
    if (selectedChannel) {
      loadThreads(selectedChannel.id)
    }
  }, [selectedChannel])

  useEffect(() => {
    if (selectedThread) {
      loadMessages(selectedThread.id)
    }
  }, [selectedThread])

  const loadChannels = async () => {
    setLoading(true)
    const data = await getChannels()
    setChannels(data)
    setLoading(false)
  }

  const loadThreads = async (channelId: string) => {
    const data = await getThreads(channelId)
    setThreads(data)
  }

  const loadMessages = async (threadId: string) => {
    const data = await getMessages(threadId)
    setMessages(data)
  }

  const handleSendMessage = async () => {
    if (!user?.id || !selectedThread || !newMessage.trim()) return

    const message = await sendMessage(selectedThread.id, user.id, newMessage)
    if (message) {
      setMessages((prev) => [...prev, message])
      setNewMessage('')
    }
  }

  if (loading) {
    return (
      <Layout space="app">
        <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950 flex items-center justify-center">
          <div className="text-sm text-slate-500">Lädt...</div>
      </div>
      </Layout>
    )
  }

  return (
    <Layout space="app">
      <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mb-8">Community Chat</h1>

        {!selectedChannel ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setSelectedChannel(channel)}
                  className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 text-left shadow-[0_22px_60px_rgba(15,23,42,0.10)] hover:shadow-lg transition-all hover:scale-[1.01]"
                >
                  <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-900/5 blur-2xl" />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{channel.name}</h3>
                {channel.description && (
                      <p className="text-sm text-slate-600">{channel.description}</p>
                )}
                  </div>
              </button>
            ))}
          </div>
        ) : !selectedThread ? (
            <div>
            <button
              onClick={() => setSelectedChannel(null)}
                className="mb-6 text-sm text-slate-600 hover:text-slate-900 transition-colors"
            >
              ← Zurück zu Channels
            </button>
              <h2 className="text-xl font-semibold text-slate-900 mb-6">{selectedChannel.name}</h2>
              <div className="space-y-3">
              {threads.map((thread) => (
                <button
                  key={thread.id}
                  onClick={() => setSelectedThread(thread)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-xl p-4 text-left shadow-sm hover:shadow-md hover:bg-slate-50/50 transition-all"
                >
                  <h3 className="font-medium text-slate-900">{thread.title}</h3>
                </button>
              ))}
            </div>
          </div>
        ) : (
            <div>
            <button
              onClick={() => setSelectedThread(null)}
                className="mb-6 text-sm text-slate-600 hover:text-slate-900 transition-colors"
            >
              ← Zurück zu Threads
            </button>
              <h2 className="text-xl font-semibold text-slate-900 mb-6">{selectedThread.title}</h2>
              <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl p-6 shadow-[0_22px_60px_rgba(15,23,42,0.10)]">
                <div className="space-y-4 max-h-96 overflow-y-auto mb-6">
                {messages.map((message) => (
                    <div key={message.id} className="flex flex-col pb-4 border-b border-slate-100 last:border-0">
                    <div className="text-xs text-slate-500 mb-1">
                        {message.user_id === user?.id ? 'Du' : 'User'} • {new Date(message.created_at).toLocaleString('de-DE')}
                    </div>
                    <div className="text-sm text-slate-900">{message.content}</div>
                  </div>
                ))}
              </div>
                <div className="flex gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Nachricht schreiben..."
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all"
                />
                <button
                  onClick={handleSendMessage}
                    className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors shadow-sm hover:shadow-md"
                >
                  Senden
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </Layout>
  )
}
