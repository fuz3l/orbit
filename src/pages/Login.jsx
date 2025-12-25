// Login page with email/password and mobile authentication
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loginMethod, setLoginMethod] = useState('email') // 'email' or 'phone'
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  // Helper to normalize phone number
  const normalizePhone = (phoneNumber) => {
    // Remove all non-digit characters
    const digits = phoneNumber.replace(/\D/g, '')
    // If starts with country code, keep as is, otherwise assume local format
    return digits
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password)
        if (error) throw error
        navigate('/setup')
      } else {
        const { error } = await signIn(email, password)
        if (error) throw error
        navigate('/home')
      }
    } catch (err) {
      let errorMessage = err.message || 'Something went wrong'
      
      // Better error messages
      if (errorMessage.includes('Email not confirmed')) {
        errorMessage = 'Email not confirmed. Check your inbox or disable email confirmation in Supabase settings.'
      } else if (errorMessage.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password. Please try again.'
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handlePhoneOTP = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!otpSent) {
        // Send OTP
        const normalizedPhone = normalizePhone(phone)
        const { error } = await supabase.auth.signInWithOtp({
          phone: `+${normalizedPhone}`,
        })
        if (error) throw error
        setOtpSent(true)
      } else {
        // Verify OTP
        const normalizedPhone = normalizePhone(phone)
        const { error } = await supabase.auth.verifyOtp({
          phone: `+${normalizedPhone}`,
          token: otp,
        })
        if (error) throw error
        navigate('/home')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>DayOne</h1>
        <p className="subtitle">Your daily business assistant</p>

        {/* Login Method Toggle */}
        <div className="login-method-toggle">
          <button
            type="button"
            className={`method-btn ${loginMethod === 'email' ? 'active' : ''}`}
            onClick={() => {
              setLoginMethod('email')
              setOtpSent(false)
              setError('')
            }}
          >
            📧 Email
          </button>
          <button
            type="button"
            className={`method-btn ${loginMethod === 'phone' ? 'active' : ''}`}
            onClick={() => {
              setLoginMethod('phone')
              setOtpSent(false)
              setError('')
            }}
          >
            📱 Phone
          </button>
        </div>

        {/* Email Login Form */}
        {loginMethod === 'email' && (
          <form onSubmit={handleEmailSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                minLength={6}
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign In'}
            </button>
          </form>
        )}

        {/* Phone Login Form */}
        {loginMethod === 'phone' && (
          <form onSubmit={handlePhoneOTP} className="login-form">
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="1234567890"
                required
                disabled={loading || otpSent}
              />
            </div>

            {otpSent && (
              <div className="form-group">
                <label htmlFor="otp">Enter OTP Code</label>
                <input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  required
                  disabled={loading}
                  maxLength={6}
                />
                <small style={{ color: '#666', marginTop: '4px' }}>
                  Check your phone for the OTP code
                </small>
              </div>
            )}

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? 'Please wait...'
                : otpSent
                ? 'Verify OTP'
                : 'Send OTP'}
            </button>
          </form>
        )}

        {loginMethod === 'email' && (
          <button
            type="button"
            className="btn-link"
            onClick={() => setIsSignUp(!isSignUp)}
            disabled={loading}
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        )}
      </div>
    </div>
  )
}

export default Login

