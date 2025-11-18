import { supabase } from './supabase'

/**
 * Podcast Service
 */

export interface PodcastEpisode {
  id: string
  title: string
  description?: string
  audio_url: string
  transcript?: string
  duration_seconds?: number
  published_at?: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface EpisodeModuleLink {
  id: string
  episode_id: string
  module_id: string
  link_type: 'required' | 'recommended' | 'optional'
  created_at: string
}

/**
 * Get all published episodes
 */
export async function getEpisodes(): Promise<PodcastEpisode[]> {
  const { data, error } = await supabase
    .from('podcast_episodes')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false })

  if (error) {
    console.error('Error fetching episodes:', error)
    return []
  }

  return (data || []) as PodcastEpisode[]
}

/**
 * Get episode by ID
 */
export async function getEpisode(episodeId: string): Promise<PodcastEpisode | null> {
  const { data, error } = await supabase
    .from('podcast_episodes')
    .select('*')
    .eq('id', episodeId)
    .single()

  if (error) {
    console.error('Error fetching episode:', error)
    return null
  }

  return data as PodcastEpisode
}

/**
 * Get module links for episode
 */
export async function getEpisodeModuleLinks(episodeId: string): Promise<EpisodeModuleLink[]> {
  const { data, error } = await supabase
    .from('episode_module_links')
    .select('*')
    .eq('episode_id', episodeId)

  if (error) {
    console.error('Error fetching episode links:', error)
    return []
  }

  return (data || []) as EpisodeModuleLink[]
}

