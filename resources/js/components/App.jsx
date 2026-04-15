import React, { useState, useEffect } from 'react'
import axios from 'axios'
import Navbar from './Navbar'
import Footer from './Footer'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Home from '../pages/Home'
import ProductDetails from '../pages/ProductDetails'
import Cart from '../pages/Cart'
import OrderHistory from '../pages/OrderHistory'
import Favorites from '../pages/Favorites'
import CustomerDashboard from '../pages/CustomerDashboard'
import AdminDashboard from '../pages/AdminDashboard'
import { 
  routes, 
  getDefaultRoute, 
  getLoginRoute,
  isRouteProtected,
  isRoleAllowed
} from '../router'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState('login')
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('auth_token')
    const storedUser = localStorage.getItem('user')
    
    if (token && storedUser) {
      try {
        const response = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (response.ok) {
          const data = await response.json()
          setUser(data.data)
          setIsAuthenticated(true)
          // Route to appropriate dashboard based on role
          const defaultRoute = getDefaultRoute(data.data.role)
          setCurrentPage(defaultRoute)
        } else {
          localStorage.removeItem('auth_token')
          localStorage.removeItem('user')
          setCurrentPage(getLoginRoute())
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user')
        setCurrentPage(getLoginRoute())
      }
    } else {
      setCurrentPage(getLoginRoute())
    }
    setLoading(false)
  }

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    
    // Clear axios headers
    delete axios.defaults.headers.common['Authorization']
    
    // Reset state
    setUser(null)
    setIsAuthenticated(false)
    setCurrentPage('login')
  }

  const renderPage = () => {
    // Show login/register when not authenticated
    if (!isAuthenticated) {
      if (currentPage === 'register') {
        return <Register setUser={setUser} setCurrentPage={setCurrentPage} setIsAuthenticated={setIsAuthenticated} />
      }
      return <Login setUser={setUser} setCurrentPage={setCurrentPage} setIsAuthenticated={setIsAuthenticated} />
    }

    // Check if page requires auth and role
    if (isRouteProtected(currentPage) && !isRoleAllowed(currentPage, user?.role)) {
      // Redirect to default route for user role
      const defaultRoute = getDefaultRoute(user?.role)
      return renderPageComponent(defaultRoute)
    }

    return renderPageComponent(currentPage)
  }

  const renderPageComponent = (pageName) => {
    // Special handling for pages that need props
    switch (pageName) {
      case 'login':
        return <Login setUser={setUser} setCurrentPage={setCurrentPage} setIsAuthenticated={setIsAuthenticated} />
      case 'register':
        return <Register setUser={setUser} setCurrentPage={setCurrentPage} setIsAuthenticated={setIsAuthenticated} />
      case 'home':
        return <Home user={user} setCurrentPage={setCurrentPage} />
      case 'customer-dashboard':
        return <CustomerDashboard user={user} setCurrentPage={setCurrentPage} />
      case 'product':
        return <ProductDetails />
      case 'cart':
        return <Cart user={user} />
      case 'orders':
        return <OrderHistory user={user} />
      case 'favorites':
        return <Favorites user={user} />
      case 'admin':
        return <AdminDashboard user={user} setCurrentPage={setCurrentPage} handleLogout={handleLogout} />
      default:
        return <Home user={user} setCurrentPage={setCurrentPage} />
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>ShoeHub is loading...</p>
      </div>
    )
  }

  return (
    <div id="app">
      {isAuthenticated && user?.role !== 'admin' && <Navbar user={user} setCurrentPage={setCurrentPage} setUser={setUser} handleLogout={handleLogout} />}
      <main className="main-content">
        {renderPage()}
      </main>
      {isAuthenticated && user?.role !== 'admin' && <Footer />}
    </div>
  )
}

export default App
