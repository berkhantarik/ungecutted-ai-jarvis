import { orbAnimations } from '../utils/animations'

interface JarvisOrbProps {
  isActive: boolean
  isSpeaking: boolean
  onClick: () => void
}

export default function JarvisOrb({ isActive, isSpeaking, onClick }: JarvisOrbProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[600px] w-full animate-slide-in-right">
      <div
        onClick={onClick}
        className={`
          relative cursor-pointer transition-all duration-500 hover:scale-105
          w-64 h-64 md:w-80 md:h-80
        `}
      >
        {/* Outer Glow */}
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-[60px] animate-pulse" />
        
        {/* The Orb */}
        <div
          className={`
            relative w-full h-full rounded-full
            bg-gradient-to-br from-emerald-400 via-cyan-500 to-blue-600
            shadow-[inset_-20px_-20px_50px_rgba(0,0,0,0.5),_0_0_50px_rgba(16,185,129,0.4)]
            flex items-center justify-center
            overflow-hidden
            ${isSpeaking ? orbAnimations.speaking : orbAnimations.idle}
            border border-white/20
            backdrop-blur-sm
          `}
        >
          {/* Inner Light Reflections (Glass Effect) */}
          <div className="absolute top-[15%] left-[20%] w-[25%] h-[15%] bg-white/40 blur-xl rounded-full transform -rotate-45" />
          <div className="absolute bottom-[20%] right-[20%] w-[30%] h-[20%] bg-blue-400/30 blur-xl rounded-full" />
          
          {/* Center Core */}
          <div className="relative z-10 w-[60%] h-[60%] rounded-full bg-gradient-to-t from-white/10 to-white/5 backdrop-blur-md border border-white/10 shadow-inner flex items-center justify-center">
             <span className="text-white/80 font-light tracking-[0.3em] text-xs md:text-sm">JARVIS</span>
          </div>
        </div>

        {/* Status Text */}
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 text-center w-full">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur px-4 py-1.5 shadow-sm border border-white/20">
            <span className={`h-2 w-2 rounded-full ${isSpeaking ? 'bg-emerald-400 animate-ping' : 'bg-emerald-500'}`} />
            <span className="text-xs font-medium text-slate-600 uppercase tracking-wider">
              {isSpeaking ? 'Spricht...' : 'Bereit • Klicken zum Öffnen'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

