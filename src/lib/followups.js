// Helper functions for follow-up management
import { supabase } from './supabase'
import { format, isBefore, isToday } from 'date-fns'

/**
 * Get all follow-ups for a user
 */
export async function getFollowUps(userId) {
  const { data, error } = await supabase
    .from('follow_ups')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })

  return { data, error }
}

/**
 * Get pending follow-ups (not completed)
 */
export async function getPendingFollowUps(userId) {
  const { data, error } = await supabase
    .from('follow_ups')
    .select('*')
    .eq('user_id', userId)
    .eq('is_completed', false)
    .order('due_date', { ascending: true, nullsFirst: false })

  return { data, error }
}

/**
 * Get overdue follow-ups
 */
export async function getOverdueFollowUps(userId) {
  const today = format(new Date(), 'yyyy-MM-dd')
  
  const { data, error } = await supabase
    .from('follow_ups')
    .select('*')
    .eq('user_id', userId)
    .eq('is_completed', false)
    .lt('due_date', today)
    .order('due_date', { ascending: true })

  return { data, error }
}

/**
 * Add a new follow-up
 */
export async function addFollowUp(userId, followUpData) {
  const { data, error } = await supabase
    .from('follow_ups')
    .insert({
      user_id: userId,
      customer_name: followUpData.customer_name || null,
      note: followUpData.note,
      due_date: followUpData.due_date || null
    })
    .select()
    .single()

  return { data, error }
}

/**
 * Update follow-up
 */
export async function updateFollowUp(followUpId, userId, updates) {
  const { data, error } = await supabase
    .from('follow_ups')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', followUpId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Mark follow-up as completed
 */
export async function completeFollowUp(followUpId, userId) {
  const { data, error } = await supabase
    .from('follow_ups')
    .update({
      is_completed: true,
      updated_at: new Date().toISOString()
    })
    .eq('id', followUpId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Delete follow-up
 */
export async function deleteFollowUp(followUpId, userId) {
  const { data, error } = await supabase
    .from('follow_ups')
    .delete()
    .eq('id', followUpId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Check if follow-up is overdue
 */
export function isFollowUpOverdue(dueDate) {
  if (!dueDate) return false
  return isBefore(new Date(dueDate), new Date()) && !isToday(new Date(dueDate))
}

