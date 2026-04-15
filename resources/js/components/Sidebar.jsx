import React from 'react'
import axios from 'axios'

function Sidebar({ user, collapsed, activeTab, onToggleCollapse, onMenuClick, onLogout, role }) {
  const handleLogoutClick = async () => {
    try {
      await axios.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      delete axios.defaults.headers.common['Authorization']
      onLogout()
    }
  }

  const menuItems = [
    { icon: '📊', label: 'Dashboard', action: 'dashboard' },
    { icon: '👥', label: 'Users', action: 'users' },
    { icon: '👞', label: 'Products', action: 'products' },
    { icon: '📦', label: 'Orders', action: 'orders' },
    { icon: '💳', label: 'Payments', action: 'payments' },
  ]

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <span className="brand-icon">👟</span>
          {!collapsed && <span className="brand-text">ShoeHub</span>}
        </div>
        <button
          className="collapse-btn"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* User Info */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        {!collapsed && (
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role?.toUpperCase()}</div>
          </div>
        )}
      </div>

      {/* Menu Items */}
      <nav className="sidebar-menu">
        {menuItems.map(item => (
          <button
            key={item.action}
            className={`menu-item ${activeTab === item.action ? 'active' : ''}`}
            onClick={() => onMenuClick(item.action)}
            title={collapsed ? item.label : ''}
          >
            <span className="menu-icon">{item.icon}</span>
            {!collapsed && <span className="menu-label">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <button
          className="logout-btn"
          onClick={handleLogoutClick}
          title={collapsed ? 'Logout' : ''}
        >
          <span className="logout-icon">🚪</span>
          {!collapsed && <span className="logout-label">Logout</span>}
        </button>
      </div>
    </div>
  )
}

export default Sidebar
