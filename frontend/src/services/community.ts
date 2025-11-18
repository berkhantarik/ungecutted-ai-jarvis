import { supabase } from './supabase'

/**
 * Community Service - Handles channels, threads, messages, and reactions
 */

export interface CommunityChannel {
  id: string
  name: string
  description?: string
  category?: string
  is_public: boolean
  is_archived: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface CommunityThread {
  id: string
  channel_id: string
  title: string
  created_by: string
  is_pinned: boolean
  is_locked: boolean
  created_at: string
  updated_at: string
}

export interface CommunityMessage {
  id: string
  thread_id: string
  user_id: string
  content: string
  is_edited: boolean
  edited_at?: string
  created_at: string
}

export interface MessageReaction {
  id: string
  message_id: string
  user_id: string
  emoji: string
  created_at: string
}

/**
 * Get all public channels
 */
export async function getChannels(): Promise<CommunityChannel[]> {
  const { data, error } = await supabase
    .from('community_channels')
    .select('*')
    .eq('is_public', true)
    .eq('is_archived', false)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching channels:', error)
    return []
  }

  return (data || []) as CommunityChannel[]
}

/**
 * Get channel by ID
 */
export async function getChannel(channelId: string): Promise<CommunityChannel | null> {
  const { data, error } = await supabase
    .from('community_channels')
    .select('*')
    .eq('id', channelId)
    .single()

  if (error) {
    console.error('Error fetching channel:', error)
    return null
  }

  return data as CommunityChannel
}

/**
 * Get threads for a channel
 */
export async function getThreads(channelId: string): Promise<CommunityThread[]> {
  const { data, error } = await supabase
    .from('community_threads')
    .select('*')
    .eq('channel_id', channelId)
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching threads:', error)
    return []
  }

  return (data || []) as CommunityThread[]
}

/**
 * Get thread by ID
 */
export async function getThread(threadId: string): Promise<CommunityThread | null> {
  const { data, error } = await supabase
    .from('community_threads')
    .select('*')
    .eq('id', threadId)
    .single()

  if (error) {
    console.error('Error fetching thread:', error)
    return null
  }

  return data as CommunityThread
}

/**
 * Create a new thread
 */
export async function createThread(
  channelId: string,
  title: string,
  userId: string
): Promise<CommunityThread | null> {
  const { data, error } = await supabase
    .from('community_threads')
    .insert({
      channel_id: channelId,
      title,
      created_by: userId,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating thread:', error)
    return null
  }

  return data as CommunityThread
}

/**
 * Get messages for a thread
 */
export async function getMessages(threadId: string): Promise<CommunityMessage[]> {
  const { data, error } = await supabase
    .from('community_messages')
    .select('*')
    .eq('thread_id', threadId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching messages:', error)
    return []
  }

  return (data || []) as CommunityMessage[]
}

/**
 * Send a message
 */
export async function sendMessage(
  threadId: string,
  userId: string,
  content: string
): Promise<CommunityMessage | null> {
  const { data, error } = await supabase
    .from('community_messages')
    .insert({
      thread_id: threadId,
      user_id: userId,
      content,
    })
    .select()
    .single()

  if (error) {
    console.error('Error sending message:', error)
    return null
  }

  return data as CommunityMessage
}

/**
 * Update a message
 */
export async function updateMessage(
  messageId: string,
  content: string,
  userId: string
): Promise<CommunityMessage | null> {
  const { data, error } = await supabase
    .from('community_messages')
    .update({
      content,
      is_edited: true,
      edited_at: new Date().toISOString(),
    })
    .eq('id', messageId)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating message:', error)
    return null
  }

  return data as CommunityMessage
}

/**
 * Delete a message
 */
export async function deleteMessage(
  messageId: string,
  userId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('community_messages')
    .delete()
    .eq('id', messageId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting message:', error)
    return false
  }

  return true
}

/**
 * Add reaction to a message
 */
export async function addReaction(
  messageId: string,
  userId: string,
  emoji: string
): Promise<MessageReaction | null> {
  const { data, error } = await supabase
    .from('message_reactions')
    .insert({
      message_id: messageId,
      user_id: userId,
      emoji,
    })
    .select()
    .single()

  if (error) {
    // Reaction might already exist
    if (error.code === '23505') {
      return null
    }
    console.error('Error adding reaction:', error)
    return null
  }

  return data as MessageReaction
}

/**
 * Remove reaction from a message
 */
export async function removeReaction(
  messageId: string,
  userId: string,
  emoji: string
): Promise<boolean> {
  const { error } = await supabase
    .from('message_reactions')
    .delete()
    .eq('message_id', messageId)
    .eq('user_id', userId)
    .eq('emoji', emoji)

  if (error) {
    console.error('Error removing reaction:', error)
    return false
  }

  return true
}

/**
 * Get reactions for a message
 */
export async function getMessageReactions(messageId: string): Promise<MessageReaction[]> {
  const { data, error } = await supabase
    .from('message_reactions')
    .select('*')
    .eq('message_id', messageId)

  if (error) {
    console.error('Error fetching reactions:', error)
    return []
  }

  return (data || []) as MessageReaction[]
}

