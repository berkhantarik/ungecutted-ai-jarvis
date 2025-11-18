import { useState, useEffect } from 'react'
import { getEpisodes } from '../../services/podcast'
import type { PodcastEpisode } from '../../services/podcast'
import PodcastPlayer from '../../components/PodcastPlayer'

export default function EpisodesPage() {
  const [episodes, setEpisodes] = useState<PodcastEpisode[]>([])
  const [selectedEpisode, setSelectedEpisode] = useState<PodcastEpisode | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEpisodes()
  }, [])

  const loadEpisodes = async () => {
    setLoading(true)
    const data = await getEpisodes()
    setEpisodes(data)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Episoden</h1>

        {loading ? (
          <div className="text-center py-12">Lädt...</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {episodes.map((episode) => (
              <div
                key={episode.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedEpisode(episode)}
              >
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{episode.title}</h3>
                {episode.description && (
                  <p className="text-sm text-slate-600 mb-4 line-clamp-3">{episode.description}</p>
                )}
                {episode.duration_seconds && (
                  <div className="text-xs text-slate-500">
                    {Math.floor(episode.duration_seconds / 60)} Min
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {selectedEpisode && (
          <PodcastPlayer
            episode={selectedEpisode}
            onClose={() => setSelectedEpisode(null)}
          />
        )}
      </div>
    </div>
  )
}

