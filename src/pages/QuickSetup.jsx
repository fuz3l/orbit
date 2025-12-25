// Quick Setup page - first login only
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import './QuickSetup.css'

function QuickSetup() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    businessName: '',
    businessType: 'shop',
    preferredLanguage: 'en',
    workingHoursStart: '09:00',
    workingHoursEnd: '18:00',
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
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

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter(d => d !== day)
        : [...prev.workingDays, day]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    setError('')

    try {
      const workingHours = {
        start: formData.workingHoursStart,
        end: formData.workingHoursEnd,
        days: formData.workingDays
      }

      const { error } = await supabase
        .from('businesses')
        .insert({
          user_id: user.id,
          business_name: formData.businessName,
          business_type: formData.businessType,
          preferred_language: formData.preferredLanguage,
          working_hours: workingHours
        })

      if (error) throw error

      navigate('/home')
    } catch (err) {
      setError(err.message || 'Failed to save setup. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="setup-container">
      <div className="setup-card">
        <h1>Welcome to DayOne!</h1>
        <p className="subtitle">Let's set up your business in 2 minutes</p>

        <form onSubmit={handleSubmit} className="setup-form">
          <div className="form-group">
            <label htmlFor="businessName">Business Name *</label>
            <input
              id="businessName"
              type="text"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              placeholder="My Shop"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="businessType">Business Type *</label>
            <select
              id="businessType"
              value={formData.businessType}
              onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
              disabled={loading}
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
              value={formData.preferredLanguage}
              onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
              disabled={loading}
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
                value={formData.workingHoursStart}
                onChange={(e) => setFormData({ ...formData, workingHoursStart: e.target.value })}
                disabled={loading}
              />
              <span>to</span>
              <input
                type="time"
                value={formData.workingHoursEnd}
                onChange={(e) => setFormData({ ...formData, workingHoursEnd: e.target.value })}
                disabled={loading}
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
                  className={`day-button ${formData.workingDays.includes(day.value) ? 'active' : ''}`}
                  onClick={() => handleDayToggle(day.value)}
                  disabled={loading}
                >
                  {day.label.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading || !formData.businessName}>
            {loading ? 'Saving...' : 'Complete Setup'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default QuickSetup

