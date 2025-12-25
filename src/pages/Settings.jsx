// Settings page - Edit business details, notification preferences, logout
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import './Settings.css'

function Settings() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [business, setBusiness] = useState({
    business_name: '',
    business_type: 'shop',
    preferred_language: 'en',
    working_hours: {
      start: '09:00',
      end: '18:00',
      days: []
    }
  })

  const daysOfWeek = [
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
    { value: 'sunday', label: 'Sunday' }
  ]

  useEffect(() => {
    if (user) {
      loadBusinessData()
    }
  }, [user])

  const loadBusinessData = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error) throw error

      if (data) {
        setBusiness({
          business_name: data.business_name || '',
          business_type: data.business_type || 'shop',
          preferred_language: data.preferred_language || 'en',
          working_hours: data.working_hours || {
            start: '09:00',
            end: '18:00',
            days: []
          }
        })
      }
    } catch (err) {
      console.error('Error loading business data:', err)
      setError('Failed to load business data')
    } finally {
      setLoading(false)
    }
  }

  const handleDayToggle = (day) => {
    setBusiness(prev => ({
      ...prev,
      working_hours: {
        ...prev.working_hours,
        days: prev.working_hours.days.includes(day)
          ? prev.working_hours.days.filter(d => d !== day)
          : [...prev.working_hours.days, day]
      }
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          business_name: business.business_name,
          business_type: business.business_type,
          preferred_language: business.preferred_language,
          working_hours: business.working_hours,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id)

      if (error) throw error

      setSuccess('Settings saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  if (loading) {
    return <div className="loading-screen">Loading settings...</div>
  }

  return (
    <div className="settings-container">
      <div className="settings-header">
        <button className="btn-back" onClick={() => navigate('/home')}>
          ← Back
        </button>
        <h1>Settings</h1>
      </div>

      <form onSubmit={handleSubmit} className="settings-form">
        <div className="form-group">
          <label htmlFor="businessName">Business Name *</label>
          <input
            id="businessName"
            type="text"
            value={business.business_name}
            onChange={(e) => setBusiness({ ...business, business_name: e.target.value })}
            required
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label htmlFor="businessType">Business Type *</label>
          <select
            id="businessType"
            value={business.business_type}
            onChange={(e) => setBusiness({ ...business, business_type: e.target.value })}
            disabled={saving}
          >
            <option value="shop">Shop / Store</option>
            <option value="service">Service Business</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="language">Preferred Language *</label>
          <select
            id="language"
            value={business.preferred_language}
            onChange={(e) => setBusiness({ ...business, preferred_language: e.target.value })}
            disabled={saving}
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="hi">Hindi</option>
            <option value="ar">Arabic</option>
          </select>
        </div>

        <div className="form-group">
          <label>Working Hours</label>
          <div className="time-inputs">
            <input
              type="time"
              value={business.working_hours.start}
              onChange={(e) => setBusiness({
                ...business,
                working_hours: { ...business.working_hours, start: e.target.value }
              })}
              disabled={saving}
            />
            <span>to</span>
            <input
              type="time"
              value={business.working_hours.end}
              onChange={(e) => setBusiness({
                ...business,
                working_hours: { ...business.working_hours, end: e.target.value }
              })}
              disabled={saving}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Working Days</label>
          <div className="days-grid">
            {daysOfWeek.map(day => (
              <button
                key={day.value}
                type="button"
                className={`day-button ${business.working_hours.days.includes(day.value) ? 'active' : ''}`}
                onClick={() => handleDayToggle(day.value)}
                disabled={saving}
              >
                {day.label.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <div className="settings-section">
        <h2>Account</h2>
        <div className="account-info">
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>User ID:</strong> {user?.id?.slice(0, 8)}...</p>
        </div>
        <button className="btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  )
}

export default Settings

