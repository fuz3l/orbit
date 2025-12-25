// Customers page - Add, view, and manage customers
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getCustomers, addCustomer, updateCustomer, deleteCustomer, getInactiveCustomers, updateLastInteraction } from '../lib/customers'
import { format, differenceInDays } from 'date-fns'
import './Customers.css'

function Customers() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [customers, setCustomers] = useState([])
  const [inactiveCustomers, setInactiveCustomers] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    last_interaction_date: format(new Date(), 'yyyy-MM-dd'),
    notes: ''
  })

  useEffect(() => {
    if (user) {
      loadCustomers()
    }
  }, [user])

  const loadCustomers = async () => {
    if (!user) return

    setLoading(true)
    try {
      const [customersResult, inactiveResult] = await Promise.all([
        getCustomers(user.id),
        getInactiveCustomers(user.id)
      ])
      
      if (customersResult.error) throw customersResult.error
      if (inactiveResult.error) throw inactiveResult.error
      
      setCustomers(customersResult.data || [])
      setInactiveCustomers(inactiveResult.data || [])
    } catch (err) {
      console.error('Error loading customers:', err)
      setError('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    setError('')
    try {
      if (editingId) {
        const { error } = await updateCustomer(editingId, user.id, formData)
        if (error) throw error
        setEditingId(null)
      } else {
        const { error } = await addCustomer(user.id, formData)
        if (error) throw error
      }
      
      resetForm()
      loadCustomers()
    } catch (err) {
      setError(err.message || 'Failed to save customer')
    }
  }

  const handleEdit = (customer) => {
    setFormData({
      name: customer.name || '',
      contact: customer.contact || '',
      last_interaction_date: customer.last_interaction_date ? format(new Date(customer.last_interaction_date), 'yyyy-MM-dd') : '',
      notes: customer.notes || ''
    })
    setEditingId(customer.id)
    setShowAddForm(true)
  }

  const handleDelete = async (id) => {
    if (!user) return
    if (!confirm('Are you sure you want to delete this customer?')) return

    try {
      const { error } = await deleteCustomer(id, user.id)
      if (error) throw error
      loadCustomers()
    } catch (err) {
      setError(err.message || 'Failed to delete customer')
    }
  }

  const handleUpdateInteraction = async (id) => {
    if (!user) return

    try {
      const { error } = await updateLastInteraction(id, user.id)
      if (error) throw error
      loadCustomers()
    } catch (err) {
      setError(err.message || 'Failed to update interaction')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      contact: '',
      last_interaction_date: format(new Date(), 'yyyy-MM-dd'),
      notes: ''
    })
    setShowAddForm(false)
    setEditingId(null)
  }

  const getDaysSinceInteraction = (lastInteractionDate) => {
    if (!lastInteractionDate) return 'Never'
    const days = differenceInDays(new Date(), new Date(lastInteractionDate))
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    return `${days} days ago`
  }

  if (loading) {
    return <div className="loading-screen">Loading customers...</div>
  }

  return (
    <div className="customers-container">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/home')}>
          ← Back
        </button>
        <h1>Customers</h1>
        <button className="btn-add" onClick={() => { resetForm(); setShowAddForm(true) }}>
          +
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Inactive Customers Alert */}
      {inactiveCustomers.length > 0 && (
        <div className="alert-card alert-inactive">
          <div className="alert-icon">👥</div>
          <div className="alert-content">
            <h3>Inactive Customers</h3>
            <p>You have {inactiveCustomers.length} customer{inactiveCustomers.length > 1 ? 's' : ''} who haven't visited in 30-60 days</p>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="add-form-card">
          <h2>{editingId ? 'Edit Customer' : 'Add Customer'}</h2>
          <form onSubmit={handleSubmit} className="customer-form">
            <div className="form-group">
              <label htmlFor="name">Customer Name *</label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ali"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact">Contact (Phone/Email)</label>
              <input
                id="contact"
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                placeholder="+1234567890 or email@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="last_interaction_date">Last Interaction Date</label>
              <input
                id="last_interaction_date"
                type="date"
                value={formData.last_interaction_date}
                onChange={(e) => setFormData({ ...formData, last_interaction_date: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes about this customer"
                rows={3}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update' : 'Add'} Customer
              </button>
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customers List */}
      <section className="section">
        <h2 className="section-title">All Customers ({customers.length})</h2>
        {customers.length === 0 ? (
          <div className="empty-state">
            <p>No customers yet. Add your first customer!</p>
          </div>
        ) : (
          <div className="customers-list">
            {customers.map((customer) => {
              const daysSince = getDaysSinceInteraction(customer.last_interaction_date)
              const isInactive = !customer.last_interaction_date || 
                differenceInDays(new Date(), new Date(customer.last_interaction_date)) >= 30

              return (
                <div key={customer.id} className={`customer-item ${isInactive ? 'inactive' : ''}`}>
                  <div className="customer-content">
                    <div className="customer-name">{customer.name}</div>
                    {customer.contact && (
                      <div className="customer-contact">{customer.contact}</div>
                    )}
                    <div className="customer-meta">
                      <span>Last visit: {daysSince}</span>
                    </div>
                    {customer.notes && (
                      <div className="customer-notes">{customer.notes}</div>
                    )}
                  </div>
                  <div className="customer-actions">
                    <button
                      className="btn-interaction"
                      onClick={() => handleUpdateInteraction(customer.id)}
                      title="Update interaction date"
                    >
                      📅
                    </button>
                    <button
                      className="btn-edit"
                      onClick={() => handleEdit(customer)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(customer.id)}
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

export default Customers

