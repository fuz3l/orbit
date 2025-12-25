// Helper functions for marketing actions
import { supabase } from './supabase'
import { format, subDays } from 'date-fns'

/**
 * Generate today's marketing action
 */
export async function generateMarketingAction(userId) {
  const today = format(new Date(), 'yyyy-MM-dd')

  // Check if action already exists for today
  const { data: existing } = await supabase
    .from('marketing_actions')
    .select('id')
    .eq('user_id', userId)
    .eq('date', today)
    .single()

  if (existing) {
    return // Already have today's action
  }

  // Get business info
  const { data: business } = await supabase
    .from('businesses')
    .select('business_name, business_type')
    .eq('user_id', userId)
    .single()

  // Get inactive customers (30-60 days)
  const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')
  const sixtyDaysAgo = format(subDays(new Date(), 60), 'yyyy-MM-dd')

  const { data: inactiveCustomers } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .or(`last_interaction_date.lt.${thirtyDaysAgo},last_interaction_date.is.null`)
    .limit(5)

  // Get active campaign
  const { data: campaign } = await supabase
    .from('marketing_campaigns')
    .select('goal')
    .eq('user_id', userId)
    .eq('is_active', true)
    .single()

  // Generate action based on context
  let actionType = 'whatsapp_status'
  let actionText = 'Post a WhatsApp status update'
  let templateText = `🌟 ${business?.business_name || 'We'} are open today! Come visit us for great deals!`

  // Check for inactive customers
  if (inactiveCustomers && inactiveCustomers.length > 0) {
    actionType = 'message_customers'
    actionText = `Message ${inactiveCustomers.length} inactive customer${inactiveCustomers.length > 1 ? 's' : ''}`
    templateText = `Hi! We miss you at ${business?.business_name || 'our store'}. We have something special for you!`
  }

  // Check campaign goal
  if (campaign) {
    switch (campaign.goal) {
      case 'get_more_customers':
        actionType = 'whatsapp_status'
        actionText = 'Share a post to attract new customers'
        templateText = `🎉 New customers welcome! Special offer at ${business?.business_name || 'our store'}. Visit us today!`
        break
      case 'increase_repeat_visits':
        actionType = 'message_customers'
        actionText = 'Send a message to recent customers'
        templateText = `Thank you for visiting ${business?.business_name || 'us'}! We'd love to see you again soon.`
        break
      case 'clear_old_stock':
        actionType = 'whatsapp_status'
        actionText = 'Post about clearance sale'
        templateText = `🔥 Clearance Sale! Limited time offers at ${business?.business_name || 'our store'}. Don't miss out!`
        break
    }
  }

  // Insert marketing action
  const { data, error } = await supabase
    .from('marketing_actions')
    .insert({
      user_id: userId,
      date: today,
      action_type: actionType,
      action_text: actionText,
      template_text: templateText,
      is_completed: false
    })
    .select()
    .single()

  return { data, error }
}

/**
 * Get today's marketing action
 */
export async function getTodayMarketingAction(userId) {
  const today = format(new Date(), 'yyyy-MM-dd')

  // Ensure action is generated
  await generateMarketingAction(userId)

  const { data, error } = await supabase
    .from('marketing_actions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', today)
    .single()

  return { data, error }
}

/**
 * Mark marketing action as completed
 */
export async function completeMarketingAction(actionId, userId) {
  const { data, error } = await supabase
    .from('marketing_actions')
    .update({ is_completed: true })
    .eq('id', actionId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Share to WhatsApp
 */
export function shareToWhatsApp(text) {
  const encodedText = encodeURIComponent(text)
  window.open(`https://wa.me/?text=${encodedText}`, '_blank')
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Failed to copy:', err)
    return false
  }
}

