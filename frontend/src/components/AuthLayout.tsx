import { ReactNode, useState } from 'react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const [cursor, setCursor] = useState({ x: 50, y: 50 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setCursor({ x, y })
  }

  const blobStyle = (multiplier = 1) => ({
    transform: `translate3d(${(cursor.x - 50) * 0.35 * multiplier}px, ${
      (cursor.y - 50) * 0.35 * multiplier
    }px, 0)`,
  })

  const tiltStyle = {
    transform: `perspective(1200px) rotateX(${(cursor.y - 50) * -0.05}deg) rotateY(${
      (cursor.x - 50) * 0.05
    }deg) translateZ(0)`,
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-950 px-4"
      onMouseMove={handleMouseMove}
    >
      {/* Hintergrund-Effekte */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-40 -left-32 h-80 w-80 rounded-full bg-slate-900/5 blur-3xl transition-transform duration-500"
          style={blobStyle(1)}
        />
        <div
          className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-slate-900/10 blur-3xl transition-transform duration-500"
          style={blobStyle(-1)}
        />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/90 to-transparent" />

        {/* 3D „Orbit“ Element */}
        <div
          className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-300/40 bg-gradient-to-br from-white/40 via-slate-50/10 to-slate-200/30 shadow-[0_18px_40px_rgba(15,23,42,0.35)] backdrop-blur-2xl"
          style={blobStyle(0.4)}
        >
          <div className="absolute inset-4 rounded-full border border-dashed border-slate-300/50" />
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900" />
          <div className="absolute -right-2 top-8 h-3 w-3 rounded-full bg-slate-900 shadow-[0_0_12px_rgba(15,23,42,0.6)]" />
          <div className="absolute left-4 -bottom-2 h-2.5 w-2.5 rounded-full bg-slate-400/80" />
        </div>
      </div>

      {/* Hauptkarte */}
      <div className="relative z-10 w-full max-w-md" style={tiltStyle}>
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-slate-50 shadow-md shadow-slate-900/25">
            <span className="text-sm font-semibold tracking-tight">UA</span>
          </div>
          <div className="text-left">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Ungecutted AI
            </div>
            <div className="text-xs font-medium text-slate-600">
              Zugang zur Jarvis‑Konsole
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white/90 shadow-[0_22px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl">
          <div className="border-b border-slate-100 px-6 pb-4 pt-6">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 text-center">
              {title}
            </h2>
            <p className="mt-2 text-center text-xs text-slate-500">{subtitle}</p>
          </div>
          <div className="px-6 py-6">{children}</div>
          {footer && (
            <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-4 text-center text-xs text-slate-500">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


