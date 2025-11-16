import { Message } from '../types'

interface ChatMessageProps {
  message: Message
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-3xl rounded-2xl px-6 py-4 ${
          isUser
            ? 'bg-primary-600 text-white'
            : 'bg-slate-700 text-slate-100 border border-slate-600'
        }`}
      >
        <div className="flex items-start gap-3">
          {!isUser && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-sm font-bold">
              AI
            </div>
          )}
          <div className="flex-1">
            <div className="whitespace-pre-wrap break-words">{message.content}</div>
            {message.created_at && (
              <div className={`text-xs mt-2 ${isUser ? 'text-primary-100' : 'text-slate-400'}`}>
                {new Date(message.created_at).toLocaleTimeString('de-DE', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            )}
          </div>
          {isUser && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-sm font-bold">
              Du
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

