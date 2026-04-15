import React, { useState, useEffect } from 'react'
import axios from 'axios'

function Navbar({ user, setCurrentPage, setUser, handleLogout }) {
  const [showMenu, setShowMenu] = useState(false)
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    if (user) {
      updateCartCount()
    }
  }, [user])

  const updateCartCount = async () => {
    const token = localStorage.getItem('auth_token')
    if (token && user) {
      try {
        const response = await axios.get('/api/cart')
        setCartCount(response.data.data?.items?.length || 0)
      } catch (error) {
        console.error('Cart count error:', error)
      }
    }
  }

  const handleLogoutClick = async () => {
    try {
      // Call logout endpoint to invalidate token on server
      await axios.post('/api/auth/logout')
    } catch (error) {
      // Logout anyway even if API call fails
      console.error('Logout error:', error)
    } finally {
      // Clear all local data
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      
      // Clear axios default headers
      delete axios.defaults.headers.common['Authorization']
      
      // Call parent logout handler
      handleLogout()
    }
  }

  const handleNavClick = (page) => {
    setCurrentPage(page)
    setShowMenu(false)
  }

  if (!user) {
    return null
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => handleNavClick('customer-dashboard')}>
          <span className="logo-text">👟 ShoeHub</span>
        </div>

        <ul className="nav-menu">
          {/* Role-based navigation */}
          {user.role === 'customer' && (
            <>
              <li><a onClick={() => handleNavClick('home')} href="#/">Browse Shoes</a></li>
              <li><a onClick={() => handleNavClick('customer-dashboard')} href="#/dashboard">Dashboard</a></li>
              <li><a onClick={() => handleNavClick('favorites')} href="#/favorites">❤️ Favorites</a></li>
            </>
          )}

          {user.role === 'admin' && (
            <>
              <li><a onClick={() => handleNavClick('admin')} href="#/admin">🔧 Admin Panel</a></li>
              <li><a onClick={() => handleNavClick('home')} href="#/">Browse</a></li>
            </>
          )}

          {/* User Menu Dropdown */}
          <li className="dropdown">
            <a onClick={(e) => { e.preventDefault(); setShowMenu(!showMenu) }} href="#">
              👤 {user.name}
            </a>
            {showMenu && (
              <ul className="dropdown-menu">
                <li className="role-badge">Role: <strong>{user.role.toUpperCase()}</strong></li>
                <li><hr/></li>
                <li><a onClick={() => handleNavClick('customer-dashboard')} href="#/profile">My Dashboard</a></li>
                {user.role === 'customer' && (
                  <li><a onClick={() => handleNavClick('orders')} href="#/orders">My Orders</a></li>
                )}
                <li><a onClick={handleLogoutClick} href="#/">🚪 Logout</a></li>
              </ul>
            )}
          </li>

          {/* Cart Icon (Customer Only) */}
          {user.role === 'customer' && (
            <li className="cart-link">
              <a onClick={() => handleNavClick('cart')} href="#/cart">
                🛒 Cart
                {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
              </a>
            </li>
          )}
        </ul>

        {/* Logout Button - Always Visible */}
        <div className="navbar-logout">
          <button onClick={handleLogoutClick} className="btn-logout">
            🚪 Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
