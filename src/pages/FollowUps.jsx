// Follow-ups page - Add, view, and manage follow-ups
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getFollowUps, addFollowUp, completeFollowUp, deleteFollowUp, isFollowUpOverdue } from '../lib/followups'
import { format } from 'date-fns'
import './FollowUps.css'

function FollowUps() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [followUps, setFollowUps] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    customer_name: '',
    note: '',
    due_date: format(new Date(), 'yyyy-MM-dd')
  })

  useEffect(() => {
    if (user) {
      loadFollowUps()
    }
  }, [user])

  const loadFollowUps = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await getFollowUps(user.id)
      if (error) throw error
      setFollowUps(data || [])
    } catch (err) {
      console.error('Error loading follow-ups:', err)
      setError('Failed to load follow-ups')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    setError('')
    try {
      const { error } = await addFollowUp(user.id, formData)
      if (error) throw error
      
      setFormData({
        customer_name: '',
        note: '',
        due_date: format(new Date(), 'yyyy-MM-dd')
      })
      setShowAddForm(false)
      loadFollowUps()
    } catch (err) {
      setError(err.message || 'Failed to add follow-up')
    }
  }

  const handleComplete = async (id) => {
    if (!user) return

    try {
      const { error } = await completeFollowUp(id, user.id)
      if (error) throw error
      loadFollowUps()
    } catch (err) {
      setError(err.message || 'Failed to complete follow-up')
    }
  }

  const handleDelete = async (id) => {
    if (!user) return
    if (!confirm('Are you sure you want to delete this follow-up?')) return

    try {
      const { error } = await deleteFollowUp(id, user.id)
      if (error) throw error
      loadFollowUps()
    } catch (err) {
      setError(err.message || 'Failed to delete follow-up')
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading follow-ups...</div>
  }

  const pendingFollowUps = followUps.filter(f => !f.is_completed)
  const completedFollowUps = followUps.filter(f => f.is_completed)

  return (
    <div className="followups-container">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/home')}>
          ← Back
        </button>
        <h1>Follow-ups</h1>
        <button className="btn-add" onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? '✕' : '+'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showAddForm && (
        <div className="add-form-card">
          <h2>Add Follow-up</h2>
          <form onSubmit={handleSubmit} className="followup-form">
            <div className="form-group">
              <label htmlFor="customer_name">Customer Name (optional)</label>
              <input
                id="customer_name"
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                placeholder="Ali"
              />
            </div>

            <div className="form-group">
              <label htmlFor="note">Note *</label>
              <textarea
                id="note"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="Ali will pay next week"
                required
                rows={3}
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

            <div className="form-actions">
              <button type="submit" className="btn-primary">Add Follow-up</button>
              <button type="button" className="btn-secondary" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pending Follow-ups */}
      <section className="section">
        <h2 className="section-title">Pending</h2>
        {pendingFollowUps.length === 0 ? (
          <div className="empty-state">
            <p>No pending follow-ups</p>
          </div>
        ) : (
          <div className="followups-list">
            {pendingFollowUps.map((followUp) => (
              <div
                key={followUp.id}
                className={`followup-item ${isFollowUpOverdue(followUp.due_date) ? 'overdue' : ''}`}
              >
                <div className="followup-content">
                  {followUp.customer_name && (
                    <div className="followup-customer">{followUp.customer_name}</div>
                  )}
                  <div className="followup-note">{followUp.note}</div>
                  <div className="followup-date">
                    Due: {format(new Date(followUp.due_date), 'MMM d, yyyy')}
                    {isFollowUpOverdue(followUp.due_date) && (
                      <span className="overdue-badge">Overdue</span>
                    )}
                  </div>
                </div>
                <div className="followup-actions">
                  <button
                    className="btn-complete"
                    onClick={() => handleComplete(followUp.id)}
                    title="Mark as done"
                  >
                    ✓
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(followUp.id)}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Follow-ups */}
      {completedFollowUps.length > 0 && (
        <section className="section">
          <h2 className="section-title">Completed</h2>
          <div className="followups-list">
            {completedFollowUps.map((followUp) => (
              <div key={followUp.id} className="followup-item completed">
                <div className="followup-content">
                  {followUp.customer_name && (
                    <div className="followup-customer">{followUp.customer_name}</div>
                  )}
                  <div className="followup-note">{followUp.note}</div>
                  <div className="followup-date">
                    Due: {format(new Date(followUp.due_date), 'MMM d, yyyy')}
                  </div>
                </div>
                <button
                  className="btn-delete"
                  onClick={() => handleDelete(followUp.id)}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default FollowUps

