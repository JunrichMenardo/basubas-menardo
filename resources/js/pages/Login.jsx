import React, { useState } from 'react'
import axios from 'axios'

function Login({ setUser, setCurrentPage, setIsAuthenticated }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Basic validation
    if (!email) {
      setError('Email is required')
      setLoading(false)
      return
    }
    
    if (!password) {
      setError('Password is required')
      setLoading(false)
      return
    }

    try {
      const response = await axios.post('/api/auth/login', {
        email,
        password
      })

      if (response.data.success) {
        const userData = response.data.data
        
        // Store token in localStorage
        localStorage.setItem('auth_token', userData.token)
        localStorage.setItem('user', JSON.stringify(userData))
        
        if (rememberMe) {
          localStorage.setItem('remember_email', email)
        }
        
        // Set axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`
        
        // Update app state
        setUser(userData)
        setIsAuthenticated(true)
        
        // Redirect immediately based on role
        if (userData.role === 'admin') {
          // Force app to recognize admin and show dashboard
          setCurrentPage('admin')
          // Also trigger a small delay to ensure state updates
          setTimeout(() => {
            window.location.reload()
          }, 100)
        } else {
          setCurrentPage('customer-dashboard')
        }
      } else {
        setError(response.data.message || 'Login failed. Please try again.')
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Connection error. Please try again later.'
      setError(errorMsg)
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Load remembered email on mount
  React.useEffect(() => {
    const remembered = localStorage.getItem('remember_email')
    if (remembered) {
      setEmail(remembered)
      setRememberMe(true)
    }
  }, [])

  return (
    <div className="auth-container login-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>👟 ShoeHub</h1>
          <p>Welcome Back!</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">📧 Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">🔒 Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading}
            />
            <label htmlFor="rememberMe">Remember my email</label>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? '⏳ Signing In...' : '✨ Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <a href="#" onClick={(e) => {
            e.preventDefault()
            setCurrentPage('register')
          }}>Create one</a></p>
          <p className="demo-creds">
            Demo: admin@example.com / password
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
