// Helper functions for generating daily priorities
import { supabase } from './supabase'
import { format, isBefore, addDays } from 'date-fns'

/**
 * Generate today's priorities (max 3)
 * Priorities include: Follow-ups, Cash collection, Business actions
 */
export async function generateDailyPriorities(userId) {
  const today = format(new Date(), 'yyyy-MM-dd')
  
  // Check if priorities already exist for today
  const { data: existing } = await supabase
    .from('daily_priorities')
    .select('id')
    .eq('user_id', userId)
    .eq('date', today)

  if (existing && existing.length >= 3) {
    return // Already have 3 priorities
  }

  const priorities = []

  // 1. Check for overdue follow-ups
  const { data: overdueFollowUps } = await supabase
    .from('follow_ups')
    .select('*')
    .eq('user_id', userId)
    .eq('is_completed', false)
    .lt('due_date', today)
    .order('due_date', { ascending: true })
    .limit(1)

  if (overdueFollowUps && overdueFollowUps.length > 0) {
    const followUp = overdueFollowUps[0]
    priorities.push({
      user_id: userId,
      date: today,
      priority_text: `Follow up with ${followUp.customer_name || 'customer'}: ${followUp.note}`,
      priority_type: 'follow_up'
    })
  }

  // 2. Check for pending payments due today or overdue
  const { data: pendingPayments } = await supabase
    .from('pending_payments')
    .select('*')
    .eq('user_id', userId)
    .eq('is_paid', false)
    .lte('due_date', today)
    .order('due_date', { ascending: true })
    .limit(1)

  if (pendingPayments && pendingPayments.length > 0) {
    const payment = pendingPayments[0]
    priorities.push({
      user_id: userId,
      date: today,
      priority_text: `Collect payment: ${payment.customer_name} - ${formatCurrency(payment.amount)}`,
      priority_type: 'cash_collection'
    })
  }

  // 3. Check for follow-ups due today
  if (priorities.length < 3) {
    const { data: todayFollowUps } = await supabase
      .from('follow_ups')
      .select('*')
      .eq('user_id', userId)
      .eq('is_completed', false)
      .eq('due_date', today)
      .limit(1)

    if (todayFollowUps && todayFollowUps.length > 0) {
      const followUp = todayFollowUps[0]
      priorities.push({
        user_id: userId,
        date: today,
        priority_text: `Follow up with ${followUp.customer_name || 'customer'}: ${followUp.note}`,
        priority_type: 'follow_up'
      })
    }
  }

  // 4. Add generic business action if we still have space
  if (priorities.length < 3) {
    const { data: business } = await supabase
      .from('businesses')
      .select('business_type')
      .eq('user_id', userId)
      .single()

    const businessActions = {
      shop: 'Review inventory and restock if needed',
      service: 'Check upcoming appointments and prepare',
      other: 'Review today\'s schedule and plan ahead'
    }

    priorities.push({
      user_id: userId,
      date: today,
      priority_text: businessActions[business?.business_type || 'other'],
      priority_type: 'business_action'
    })
  }

  // Insert priorities (only if we have space)
  const existingCount = existing?.length || 0
  if (priorities.length > 0 && existingCount < 3) {
    const toInsert = priorities.slice(0, 3 - existingCount)
    await supabase
      .from('daily_priorities')
      .insert(toInsert)
  }
}

/**
 * Get today's priorities
 */
export async function getTodayPriorities(userId) {
  const today = format(new Date(), 'yyyy-MM-dd')
  
  // Ensure priorities are generated
  await generateDailyPriorities(userId)

  const { data, error } = await supabase
    .from('daily_priorities')
    .select('*')
    .eq('user_id', userId)
    .eq('date', today)
    .order('created_at', { ascending: true })
    .limit(3)

  return { data, error }
}

/**
 * Mark priority as completed
 */
export async function completePriority(priorityId, userId) {
  const { data, error } = await supabase
    .from('daily_priorities')
    .update({ is_completed: true })
    .eq('id', priorityId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

