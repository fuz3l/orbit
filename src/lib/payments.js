// Helper functions for payment/cash flow management
import { supabase } from './supabase'
import { format, isBefore, isToday } from 'date-fns'

/**
 * Get all pending payments for a user
 */
export async function getPendingPayments(userId) {
  const { data, error } = await supabase
    .from('pending_payments')
    .select('*')
    .eq('user_id', userId)
    .eq('is_paid', false)
    .order('due_date', { ascending: true })

  return { data, error }
}

/**
 * Get overdue payments
 */
export async function getOverduePayments(userId) {
  const today = format(new Date(), 'yyyy-MM-dd')
  
  const { data, error } = await supabase
    .from('pending_payments')
    .select('*')
    .eq('user_id', userId)
    .eq('is_paid', false)
    .lt('due_date', today)
    .order('due_date', { ascending: true })

  return { data, error }
}

/**
 * Add a new pending payment
 */
export async function addPayment(userId, paymentData) {
  const { data, error } = await supabase
    .from('pending_payments')
    .insert({
      user_id: userId,
      customer_id: paymentData.customer_id || null,
      customer_name: paymentData.customer_name,
      amount: paymentData.amount,
      due_date: paymentData.due_date,
      notes: paymentData.notes || null
    })
    .select()
    .single()

  return { data, error }
}

/**
 * Update payment
 */
export async function updatePayment(paymentId, userId, updates) {
  const { data, error } = await supabase
    .from('pending_payments')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', paymentId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Mark payment as paid
 */
export async function markPaymentPaid(paymentId, userId) {
  const { data, error } = await supabase
    .from('pending_payments')
    .update({
      is_paid: true,
      updated_at: new Date().toISOString()
    })
    .eq('id', paymentId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Delete payment
 */
export async function deletePayment(paymentId, userId) {
  const { data, error } = await supabase
    .from('pending_payments')
    .delete()
    .eq('id', paymentId)
    .eq('user_id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Format currency
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

/**
 * Check if payment is overdue
 */
export function isPaymentOverdue(dueDate) {
  return isBefore(new Date(dueDate), new Date()) && !isToday(new Date(dueDate))
}

