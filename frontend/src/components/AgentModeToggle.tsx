interface AgentModeToggleProps {
  enabled: boolean
  onToggle: (enabled: boolean) => void
}

export default function AgentModeToggle({ enabled, onToggle }: AgentModeToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-400">Agent-Modus:</span>
      <button
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-primary-600' : 'bg-slate-600'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      <span className="text-xs text-slate-400">
        {enabled ? 'Ein' : 'Aus'}
      </span>
    </div>
  )
}

