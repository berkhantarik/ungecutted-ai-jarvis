import { useState, useRef, useEffect } from 'react'
import { Message } from '../types'
import AgentModeToggle from './AgentModeToggle'

interface JarvisChatExpandedProps {
  messages: Message[]
  onSendMessage: (content: string) => void
  loading: boolean
  onCollapse: () => void
  agentMode: boolean
  onAgentModeToggle: (enabled: boolean) => void
}

function JarvisChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6 animate-slide-in-right`}>
      <div
        className={`max-w-3xl rounded-2xl px-6 py-4 shadow-sm ${
          isUser
            ? 'bg-slate-900 text-white rounded-br-none'
            : 'bg-white border border-emerald-100 text-slate-800 rounded-bl-none shadow-[0_4px_20px_rgba(16,185,129,0.05)]'
        }`}
      >
        <div className="flex items-start gap-3">
          {!isUser && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-emerald-500/30">
              AI
            </div>
          )}
          <div className="flex-1">
            <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {message.content}
            </div>
            {message.created_at && (
              <div className={`text-[10px] mt-2 ${isUser ? 'text-slate-400' : 'text-slate-400'}`}>
                {new Date(message.created_at).toLocaleTimeString('de-DE', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            )}
          </div>
          {isUser && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold">
              DU
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function JarvisChatExpanded({
  messages,
  onSendMessage,
  loading,
  onCollapse,
  agentMode,
  onAgentModeToggle,
}: JarvisChatExpandedProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [input])

  const handleSubmit = () => {
    if (input.trim() && !loading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex flex-col h-[85vh] w-full max-w-6xl mx-auto bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.1)] border border-white/50 overflow-hidden transition-all duration-500 animate-scale-in">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 bg-white/50">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
            <div className="absolute inset-0 h-3 w-3 rounded-full bg-emerald-500 blur-sm" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Jarvis Command Center</h2>
            <p className="text-xs text-slate-500">AI Assistant & Project Manager</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden sm:block">
             <AgentModeToggle enabled={agentMode} onToggle={onAgentModeToggle} />
          </div>
          
          <button
            onClick={onCollapse}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors group"
            title="Minimieren"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-hover:text-slate-700">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-8 py-6 bg-slate-50/50 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
             <div className="w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 blur-xl opacity-20" />
             <h3 className="text-xl font-semibold text-slate-700">Wie kann ich helfen?</h3>
             <p className="text-slate-500 max-w-md mt-2">
               Ich kann beim Projektmanagement helfen, Code schreiben, Fragen beantworten oder einfach brainstormen.
             </p>
          </div>
        ) : (
          messages.map((msg) => <JarvisChatMessage key={msg.id} message={msg} />)
        )}
        
        {loading && (
          <div className="flex justify-start animate-pulse">
             <div className="bg-white border border-emerald-100 px-6 py-4 rounded-2xl rounded-bl-none shadow-sm">
               <div className="flex gap-1.5">
                 <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                 <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                 <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
               </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100">
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-blue-500/5 rounded-2xl blur transition-opacity duration-500 opacity-0 focus-within:opacity-100" />
          
          <div className="relative flex items-end gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm focus-within:border-emerald-300 focus-within:ring-4 focus-within:ring-emerald-500/5 transition-all">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={agentMode ? "Befehl für Agent eingeben..." : "Nachricht an Jarvis..."}
              rows={1}
              disabled={loading}
              className="w-full max-h-32 px-4 py-3 bg-transparent border-none resize-none focus:ring-0 text-slate-800 placeholder:text-slate-400"
            />
            
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || loading}
              className={`
                p-3 rounded-xl flex-shrink-0 transition-all duration-200
                ${input.trim() && !loading 
                  ? 'bg-slate-900 text-white hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 transform hover:scale-105' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'}
              `}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
          
          <div className="mt-2 flex justify-between px-2">
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="inline-block w-1 h-1 rounded-full bg-slate-400"></span>
              Enter zum Senden
            </p>
            <p className="text-[10px] text-slate-400">
              Jarvis powered by GPT-4 & Context7
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

