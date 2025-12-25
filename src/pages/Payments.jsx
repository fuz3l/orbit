// Payments page - Track pending payments and cash flow
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getPendingPayments, getOverduePayments, addPayment, markPaymentPaid, deletePayment, formatCurrency, isPaymentOverdue } from '../lib/payments'
import { getCustomers } from '../lib/customers'
import { format } from 'date-fns'
import './Payments.css'

function Payments() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [payments, setPayments] = useState([])
  const [overduePayments, setOverduePayments] = useState([])
  const [customers, setCustomers] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    customer_id: '',
    customer_name: '',
    amount: '',
    due_date: format(new Date(), 'yyyy-MM-dd'),
    notes: ''
  })

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    if (!user) return

    setLoading(true)
    try {
      const [paymentsResult, overdueResult, customersResult] = await Promise.all([
        getPendingPayments(user.id),
        getOverduePayments(user.id),
        getCustomers(user.id)
      ])
      
      if (paymentsResult.error) throw paymentsResult.error
      if (overdueResult.error) throw overdueResult.error
      if (customersResult.error) throw customersResult.error
      
      setPayments(paymentsResult.data || [])
      setOverduePayments(overdueResult.data || [])
      setCustomers(customersResult.data || [])
    } catch (err) {
      console.error('Error loading payments:', err)
      setError('Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    setError('')
    try {
      const { error } = await addPayment(user.id, {
        ...formData,
        amount: parseFloat(formData.amount)
      })
      if (error) throw error
      
      resetForm()
      loadData()
    } catch (err) {
      setError(err.message || 'Failed to add payment')
    }
  }

  const handleCustomerSelect = (customerId) => {
    const customer = customers.find(c => c.id === customerId)
    if (customer) {
      setFormData({
        ...formData,
        customer_id: customerId,
        customer_name: customer.name
      })
    }
  }

  const handleMarkPaid = async (id) => {
    if (!user) return

    try {
      const { error } = await markPaymentPaid(id, user.id)
      if (error) throw error
      loadData()
    } catch (err) {
      setError(err.message || 'Failed to mark payment as paid')
    }
  }

  const handleDelete = async (id) => {
    if (!user) return
    if (!confirm('Are you sure you want to delete this payment?')) return

    try {
      const { error } = await deletePayment(id, user.id)
      if (error) throw error
      loadData()
    } catch (err) {
      setError(err.message || 'Failed to delete payment')
    }
  }

  const resetForm = () => {
    setFormData({
      customer_id: '',
      customer_name: '',
      amount: '',
      due_date: format(new Date(), 'yyyy-MM-dd'),
      notes: ''
    })
    setShowAddForm(false)
  }

  const totalPending = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0)
  const totalOverdue = overduePayments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0)

  if (loading) {
    return <div className="loading-screen">Loading payments...</div>
  }

  return (
    <div className="payments-container">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/home')}>
          ← Back
        </button>
        <h1>Payments</h1>
        <button className="btn-add" onClick={() => setShowAddForm(true)}>
          +
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-label">Total Pending</div>
          <div className="summary-value">{formatCurrency(totalPending)}</div>
        </div>
        {totalOverdue > 0 && (
          <div className="summary-card overdue">
            <div className="summary-label">Overdue</div>
            <div className="summary-value">{formatCurrency(totalOverdue)}</div>
          </div>
        )}
      </div>

      {/* Overdue Payments Alert */}
      {overduePayments.length > 0 && (
        <div className="alert-card alert-overdue">
          <div className="alert-icon">⚠️</div>
          <div className="alert-content">
            <h3>Overdue Payments</h3>
            <p>You have {overduePayments.length} overdue payment{overduePayments.length > 1 ? 's' : ''} totaling {formatCurrency(totalOverdue)}</p>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="add-form-card">
          <h2>Add Pending Payment</h2>
          <form onSubmit={handleSubmit} className="payment-form">
            <div className="form-group">
              <label htmlFor="customer_id">Customer (optional)</label>
              <select
                id="customer_id"
                value={formData.customer_id}
                onChange={(e) => handleCustomerSelect(e.target.value)}
              >
                <option value="">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="customer_name">Customer Name *</label>
              <input
                id="customer_name"
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                placeholder="Ali"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount *</label>
              <input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="100.00"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="due_date">Due Date *</label>
              <input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Payment notes"
                rows={3}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">Add Payment</button>
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payments List */}
      <section className="section">
        <h2 className="section-title">Pending Payments ({payments.length})</h2>
        {payments.length === 0 ? (
          <div className="empty-state">
            <p>No pending payments</p>
          </div>
        ) : (
          <div className="payments-list">
            {payments.map((payment) => {
              const overdue = isPaymentOverdue(payment.due_date)
              
              return (
                <div key={payment.id} className={`payment-item ${overdue ? 'overdue' : ''}`}>
                  <div className="payment-content">
                    <div className="payment-customer">{payment.customer_name}</div>
                    <div className="payment-amount">{formatCurrency(payment.amount)}</div>
                    <div className="payment-date">
                      Due: {format(new Date(payment.due_date), 'MMM d, yyyy')}
                      {overdue && <span className="overdue-badge">Overdue</span>}
                    </div>
                    {payment.notes && (
                      <div className="payment-notes">{payment.notes}</div>
                    )}
                  </div>
                  <div className="payment-actions">
                    <button
                      className="btn-paid"
                      onClick={() => handleMarkPaid(payment.id)}
                      title="Mark as paid"
                    >
                      ✓ Paid
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(payment.id)}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default Payments

