// Main App component with routing
import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import QuickSetup from './pages/QuickSetup'
import Home from './pages/Home'
import Settings from './pages/Settings'
import FollowUps from './pages/FollowUps'
import Customers from './pages/Customers'
import Payments from './pages/Payments'
import MarketingCampaign from './pages/MarketingCampaign'
import './App.css'

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading-screen">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

// Check if user needs setup
const SetupCheck = ({ children }) => {
  const { user } = useAuth()
  const [needsSetup, setNeedsSetup] = useState(true)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const checkSetup = async () => {
      if (!user) {
        setChecking(false)
        return
      }
      
      try {
        const { data, error } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', user.id)
          .single()

        setNeedsSetup(!data)
      } catch (err) {
        console.error('Error checking setup:', err)
        // If there's an error (e.g., missing credentials), assume setup is needed
        setNeedsSetup(true)
      } finally {
        setChecking(false)
      }
    }

    checkSetup()
  }, [user])

  if (checking) {
    return <div className="loading-screen">Loading...</div>
  }

  if (needsSetup) {
    return <Navigate to="/setup" replace />
  }

  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div>Loading DayOne...</div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/home" replace />} />
      <Route
        path="/setup"
        element={
          <ProtectedRoute>
            <QuickSetup />
          </ProtectedRoute>
        }
      />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <SetupCheck>
              <Home />
            </SetupCheck>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SetupCheck>
              <Settings />
            </SetupCheck>
          </ProtectedRoute>
        }
      />
      <Route
        path="/follow-ups"
        element={
          <ProtectedRoute>
            <SetupCheck>
              <FollowUps />
            </SetupCheck>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers"
        element={
          <ProtectedRoute>
            <SetupCheck>
              <Customers />
            </SetupCheck>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <SetupCheck>
              <Payments />
            </SetupCheck>
          </ProtectedRoute>
        }
      />
      <Route
        path="/campaign"
        element={
          <ProtectedRoute>
            <SetupCheck>
              <MarketingCampaign />
            </SetupCheck>
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to={user ? "/home" : "/login"} replace />} />
    </Routes>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <AppRoutes />
        </div>
      </AuthProvider>
    </Router>
  )
}

export default App
