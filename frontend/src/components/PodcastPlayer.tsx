import { useState, useRef, useEffect } from 'react'
import type { PodcastEpisode } from '../services/podcast'

interface PodcastPlayerProps {
  episode: PodcastEpisode
  onClose?: () => void
}

export default function PodcastPlayer({ episode, onClose }: PodcastPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => setDuration(audio.duration)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
    }
  }, [])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.pause()
    } else {
      audio.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return

    const newTime = parseFloat(e.target.value)
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg z-50">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={togglePlay}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          <div className="flex-1">
            <div className="text-sm font-medium text-slate-900">{episode.title}</div>
            <div className="flex items-center gap-4 mt-1">
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="text-xs text-slate-500">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            </div>
          </div>

          <select
            value={playbackRate}
            onChange={(e) => {
              const rate = parseFloat(e.target.value)
              setPlaybackRate(rate)
              if (audioRef.current) {
                audioRef.current.playbackRate = rate
              }
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none"
          >
            <option value="0.5">0.5x</option>
            <option value="0.75">0.75x</option>
            <option value="1">1x</option>
            <option value="1.25">1.25x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>

          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-600 hover:text-slate-900"
            >
              ✕
            </button>
          )}

          <audio
            ref={audioRef}
            src={episode.audio_url}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />
        </div>
      </div>
    </div>
  )
}

