// Home page - Core screen with priorities, marketing nudge, and follow-up alert
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { getTodayPriorities, completePriority } from '../lib/priorities'
import { getTodayMarketingAction, completeMarketingAction, shareToWhatsApp, copyToClipboard } from '../lib/marketing'
import { format, isBefore } from 'date-fns'
import './Home.css'

function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [priorities, setPriorities] = useState([])
  const [marketingAction, setMarketingAction] = useState(null)
  const [pendingFollowUp, setPendingFollowUp] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (user) {
      loadHomeData()
    }
  }, [user])

  const loadHomeData = async () => {
    if (!user) return

    setLoading(true)
    try {
      // Load priorities
      const { data: prioritiesData } = await getTodayPriorities(user.id)
      setPriorities(prioritiesData || [])

      // Load marketing action
      const { data: marketingData } = await getTodayMarketingAction(user.id)
      setMarketingAction(marketingData)

      // Load pending follow-up (overdue or due today)
      const today = format(new Date(), 'yyyy-MM-dd')
      const { data: followUps } = await supabase
        .from('follow_ups')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_completed', false)
        .lte('due_date', today)
        .order('due_date', { ascending: true })
        .limit(1)

      if (followUps && followUps.length > 0) {
        setPendingFollowUp(followUps[0])
      }
    } catch (error) {
      console.error('Error loading home data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompletePriority = async (priorityId) => {
    if (!user) return

    const { error } = await completePriority(priorityId, user.id)
    if (!error) {
      setPriorities(prev => prev.map(p => 
        p.id === priorityId ? { ...p, is_completed: true } : p
      ))
    }
  }

  const handleCompleteMarketing = async () => {
    if (!user || !marketingAction) return

    const { error } = await completeMarketingAction(marketingAction.id, user.id)
    if (!error) {
      setMarketingAction(prev => prev ? { ...prev, is_completed: true } : null)
    }
  }

  const handleShareWhatsApp = () => {
    if (marketingAction?.template_text) {
      shareToWhatsApp(marketingAction.template_text)
      handleCompleteMarketing()
    }
  }

  const handleCopyText = async () => {
    if (marketingAction?.template_text) {
      const success = await copyToClipboard(marketingAction.template_text)
      if (success) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        handleCompleteMarketing()
      }
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading your day...</div>
  }

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>Today</h1>
        <button className="btn-icon" onClick={() => navigate('/settings')}>
          ⚙️
        </button>
      </div>

      {/* Pending Follow-up Alert */}
      {pendingFollowUp && (
        <div className="alert-card alert-followup">
          <div className="alert-icon">🔔</div>
          <div className="alert-content">
            <h3>Follow-up Reminder</h3>
            <p>
              {pendingFollowUp.customer_name && `${pendingFollowUp.customer_name}: `}
              {pendingFollowUp.note}
            </p>
            {isBefore(new Date(pendingFollowUp.due_date), new Date()) && (
              <span className="alert-badge">Overdue</span>
            )}
          </div>
        </div>
      )}

      {/* Today's Priorities */}
      <section className="section">
        <h2 className="section-title">Your 3 Priorities Today</h2>
        {priorities.length === 0 ? (
          <div className="empty-state">
            <p>No priorities for today. Great job! 🎉</p>
          </div>
        ) : (
          <div className="priorities-list">
            {priorities.map((priority) => (
              <div
                key={priority.id}
                className={`priority-item ${priority.is_completed ? 'completed' : ''}`}
              >
                <button
                  className="checkbox"
                  onClick={() => !priority.is_completed && handleCompletePriority(priority.id)}
                  disabled={priority.is_completed}
                >
                  {priority.is_completed ? '✓' : ''}
                </button>
                <span className="priority-text">{priority.priority_text}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Marketing Nudge */}
      {marketingAction && !marketingAction.is_completed && (
        <section className="section">
          <h2 className="section-title">Marketing Action</h2>
          <div className="marketing-card">
            <p className="marketing-action-text">{marketingAction.action_text}</p>
            {marketingAction.template_text && (
              <div className="marketing-template">
                <textarea
                  readOnly
                  value={marketingAction.template_text}
                  className="template-textarea"
                />
                <div className="marketing-actions">
                  <button className="btn-secondary" onClick={handleShareWhatsApp}>
                    📱 Share to WhatsApp
                  </button>
                  <button className="btn-secondary" onClick={handleCopyText}>
                    {copied ? '✓ Copied!' : '📋 Copy Text'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="quick-action-btn" onClick={() => navigate('/follow-ups')}>
          ➕ Add Follow-up
        </button>
        <button className="quick-action-btn" onClick={() => navigate('/customers')}>
          👥 Customers
        </button>
        <button className="quick-action-btn" onClick={() => navigate('/payments')}>
          💰 Payments
        </button>
        <button className="quick-action-btn" onClick={() => navigate('/campaign')}>
          🎯 Campaign
        </button>
      </div>
    </div>
  )
}

export default Home

