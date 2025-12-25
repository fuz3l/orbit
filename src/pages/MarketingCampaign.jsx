// Marketing Campaign page - Select and manage marketing goals
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import './MarketingCampaign.css'

function MarketingCampaign() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [activeCampaign, setActiveCampaign] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const campaignGoals = [
    {
      id: 'get_more_customers',
      title: 'Get More Customers',
      description: 'Attract new customers to your business',
      icon: '👥'
    },
    {
      id: 'increase_repeat_visits',
      title: 'Increase Repeat Visits',
      description: 'Encourage existing customers to visit again',
      icon: '🔄'
    },
    {
      id: 'clear_old_stock',
      title: 'Clear Old Stock',
      description: 'Promote clearance sales and special offers',
      icon: '🔥'
    }
  ]

  useEffect(() => {
    if (user) {
      loadActiveCampaign()
    }
  }, [user])

  const loadActiveCampaign = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error
      }

      setActiveCampaign(data)
    } catch (err) {
      console.error('Error loading campaign:', err)
      setError('Failed to load campaign')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectGoal = async (goalId) => {
    if (!user) return

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      // Deactivate any existing active campaign
      if (activeCampaign) {
        await supabase
          .from('marketing_campaigns')
          .update({ is_active: false })
          .eq('user_id', user.id)
          .eq('is_active', true)
      }

      // Check if campaign already exists for this goal
      const { data: existing } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('user_id', user.id)
        .eq('goal', goalId)
        .single()

      if (existing) {
        // Reactivate existing campaign
        const { error } = await supabase
          .from('marketing_campaigns')
          .update({ is_active: true, updated_at: new Date().toISOString() })
          .eq('id', existing.id)
          .eq('user_id', user.id)

        if (error) throw error
      } else {
        // Create new campaign
        const { error } = await supabase
          .from('marketing_campaigns')
          .insert({
            user_id: user.id,
            goal: goalId,
            is_active: true
          })

        if (error) throw error
      }

      setSuccess('Campaign activated! Daily marketing actions will be tailored to this goal.')
      setTimeout(() => setSuccess(''), 3000)
      loadActiveCampaign()
    } catch (err) {
      setError(err.message || 'Failed to activate campaign')
    } finally {
      setLoading(false)
    }
  }

  const handleDeactivate = async () => {
    if (!user || !activeCampaign) return

    if (!confirm('Are you sure you want to deactivate this campaign?')) return

    setError('')
    setLoading(true)

    try {
      const { error } = await supabase
        .from('marketing_campaigns')
        .update({ is_active: false })
        .eq('id', activeCampaign.id)
        .eq('user_id', user.id)

      if (error) throw error

      setActiveCampaign(null)
      setSuccess('Campaign deactivated')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to deactivate campaign')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading campaign...</div>
  }

  return (
    <div className="campaign-container">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/home')}>
          ← Back
        </button>
        <h1>Marketing Campaign</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="campaign-info">
        <p className="info-text">
          Select a marketing goal to customize your daily marketing actions. 
          The app will suggest actions tailored to your goal.
        </p>
      </div>

      {activeCampaign && (
        <div className="active-campaign-card">
          <div className="active-campaign-header">
            <h2>Active Campaign</h2>
            <button className="btn-deactivate" onClick={handleDeactivate}>
              Deactivate
            </button>
          </div>
          {(() => {
            const goal = campaignGoals.find(g => g.id === activeCampaign.goal)
            return (
              <div className="active-campaign-content">
                <div className="campaign-icon">{goal?.icon}</div>
                <div>
                  <div className="campaign-title">{goal?.title}</div>
                  <div className="campaign-description">{goal?.description}</div>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      <section className="section">
        <h2 className="section-title">Select Your Goal</h2>
        <div className="goals-grid">
          {campaignGoals.map((goal) => {
            const isActive = activeCampaign?.goal === goal.id

            return (
              <button
                key={goal.id}
                className={`goal-card ${isActive ? 'active' : ''}`}
                onClick={() => !isActive && handleSelectGoal(goal.id)}
                disabled={loading || isActive}
              >
                <div className="goal-icon">{goal.icon}</div>
                <div className="goal-title">{goal.title}</div>
                <div className="goal-description">{goal.description}</div>
                {isActive && (
                  <div className="active-badge">Active</div>
                )}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default MarketingCampaign

