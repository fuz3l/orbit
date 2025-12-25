// Helper functions for customer management
import { supabase } from './supabase'
import { format, subDays, differenceInDays } from 'date-fns'

/**
 * Get all customers for a user
 */
export async function getCustomers(userId) {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .order('last_interaction_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })

  return { data, error }
}

/**
 * Add a new customer
 */
export async function addCustomer(userId, customerData) {
  const { data, error } = await supabase
    .from('customers')
    .insert({
      user_id: userId,
      name: customerData.name,
      contact: customerData.contact,
      last_interaction_date: customerData.last_interaction_date || null,
      notes: customerData.notes || null
    })
    .select()
    .single()

  return { data, error }
}

/**
 * Update customer
 */
export async function updateCustomer(customerId, userId, updates) {
  const { data, error } = await supabase
    .from('customers')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', customerId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Delete customer
 */
export async function deleteCustomer(customerId, userId) {
  const { data, error } = await supabase
    .from('customers')
    .delete()
    .eq('id', customerId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Get inactive customers (30-60 days since last interaction)
 */
export async function getInactiveCustomers(userId) {
  const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')
  const sixtyDaysAgo = format(subDays(new Date(), 60), 'yyyy-MM-dd')

  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .or(`last_interaction_date.lt.${thirtyDaysAgo},last_interaction_date.is.null`)
    .order('last_interaction_date', { ascending: true, nullsFirst: true })

  if (data) {
    // Filter to only 30-60 days inactive
    const filtered = data.filter(customer => {
      if (!customer.last_interaction_date) return true
      const daysSince = differenceInDays(new Date(), new Date(customer.last_interaction_date))
      return daysSince >= 30 && daysSince <= 60
    })
    return { data: filtered, error }
  }

  return { data, error }
}

/**
 * Update last interaction date for a customer
 */
export async function updateLastInteraction(customerId, userId, date = new Date()) {
  const { data, error } = await supabase
    .from('customers')
    .update({
      last_interaction_date: format(date, 'yyyy-MM-dd'),
      updated_at: new Date().toISOString()
    })
    .eq('id', customerId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

