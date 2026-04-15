import React, { useState, useEffect } from 'react'
import axios from 'axios'

function CustomerDashboard({ user, setCurrentPage }) {
  const [stats, setStats] = useState({
    totalOrders: 0,
    favorites: 0,
    pendingOrders: 0,
    totalSpent: 0
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDashboardData()
  }, [user])

  const fetchDashboardData = async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch orders
      const ordersResponse = await axios.get('/api/orders')
      const ordersData = ordersResponse.data.data || []
      
      // Fetch favorites
      const favoritesResponse = await axios.get('/api/favorites')
      const favoritesData = favoritesResponse.data.data || []

      if (Array.isArray(ordersData)) {
        const pending = ordersData.filter(o => o.status === 'pending').length
        const total = ordersData.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0)
        
        setStats({
          totalOrders: ordersData.length,
          favorites: Array.isArray(favoritesData) ? favoritesData.length : 0,
          pendingOrders: pending,
          totalSpent: total.toFixed(2)
        })
        
        setRecentOrders(ordersData.slice(0, 5))
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading your dashboard...</div>
  }

  if (error) {
    return <div className="error-message">{error}</div>
  }

  return (
    <div className="customer-dashboard">
      {/* Welcome Section */}
      <div className="welcome-section">
        <h1>Welcome, {user?.name}! 👟</h1>
        <p>Manage your orders, favorites, and account from here</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
          <button 
            className="stat-btn"
            onClick={() => setCurrentPage('orders')}
          >
            View Orders →
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.pendingOrders}</h3>
            <p>Pending Orders</p>
          </div>
          <button 
            className="stat-btn"
            onClick={() => setCurrentPage('orders')}
          >
            Track Orders →
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-icon">❤️</div>
          <div className="stat-content">
            <h3>{stats.favorites}</h3>
            <p>Favorite Shoes</p>
          </div>
          <button 
            className="stat-btn"
            onClick={() => setCurrentPage('favorites')}
          >
            View Favorites →
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>${stats.totalSpent}</h3>
            <p>Total Spent</p>
          </div>
          <button 
            className="stat-btn"
            onClick={() => setCurrentPage('orders')}
          >
            See Details →
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button 
            className="action-btn btn-primary"
            onClick={() => setCurrentPage('home')}
          >
            🔍 Browse Shoes
          </button>
          <button 
            className="action-btn btn-secondary"
            onClick={() => setCurrentPage('cart')}
          >
            🛒 View Cart
          </button>
          <button 
            className="action-btn btn-secondary"
            onClick={() => setCurrentPage('favorites')}
          >
            ❤️ My Favorites
          </button>
          <button 
            className="action-btn btn-secondary"
            onClick={() => setCurrentPage('orders')}
          >
            📋 Order History
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div className="recent-orders">
          <h2>Recent Orders</h2>
          <div className="orders-list">
            {recentOrders.map(order => (
              <div key={order.id} className="order-item">
                <div className="order-header">
                  <span className="order-number">#{order.order_number}</span>
                  <span className={`order-status status-${order.status}`}>
                    {order.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="order-details">
                  <span>{order.items_count} item(s)</span>
                  <span>${order.total}</span>
                  <span>{new Date(order.created_at).toLocaleDateString()}</span>
                </div>
                <button 
                  className="view-btn"
                  onClick={() => setCurrentPage('orders')}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Cards */}
      <div className="info-section">
        <div className="info-card">
          <h3>💳 Payment Methods</h3>
          <p>We accept Stripe, PayMongo, and Cash on Delivery for your convenience.</p>
          <button className="info-link">Learn more →</button>
        </div>
        <div className="info-card">
          <h3>🚚 Shipping Info</h3>
          <p>Track your orders in real-time and get delivery updates directly.</p>
          <button className="info-link">View Status →</button>
        </div>
        <div className="info-card">
          <h3>❓ Need Help?</h3>
          <p>Have questions? Send an inquiry to the seller or check FAQ.</p>
          <button className="info-link">Contact Support →</button>
        </div>
      </div>
    </div>
  )
}

export default CustomerDashboard
