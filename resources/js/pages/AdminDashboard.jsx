import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import HeroBanner from '../components/HeroBanner'

function AdminDashboard({ user, setCurrentPage, handleLogout }) {
  const [dashboard, setDashboard] = useState(null)
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showAddProductForm, setShowAddProductForm] = useState(false)
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    description: '',
    price: '',
    color: '',
    stock_quantity: '',
    category_id: '',
    main_image_url: ''
  })
  const [categories, setCategories] = useState([])

  useEffect(() => {
    fetchDashboard()
    fetchUsers()
    fetchProducts()
    fetchOrders()
    fetchCategories()
  }, [])

  const fetchDashboard = async () => {
    const token = localStorage.getItem('auth_token')
    try {
      const response = await fetch('/api/admin/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setDashboard(data.data)
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    const token = localStorage.getItem('auth_token')
    try {
      const response = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setUsers(data.data.data)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchProducts = async () => {
    const token = localStorage.getItem('auth_token')
    try {
      const response = await fetch('/api/admin/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setProducts(data.data.data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const fetchOrders = async () => {
    const token = localStorage.getItem('auth_token')
    try {
      const response = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setOrders(data.data.data)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }

  const fetchCategories = async () => {
    const token = localStorage.getItem('auth_token')
    try {
      const response = await fetch('/api/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setCategories(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleAddProduct = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('auth_token')
    
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...newProduct,
          price: parseFloat(newProduct.price),
          stock_quantity: parseInt(newProduct.stock_quantity),
          category_id: parseInt(newProduct.category_id),
          status: 'approved'
        })
      })
      
      if (response.ok) {
        alert('Product added successfully!')
        setShowAddProductForm(false)
        setNewProduct({
          name: '',
          brand: '',
          description: '',
          price: '',
          color: '',
          stock_quantity: '',
          category_id: '',
          main_image_url: ''
        })
        fetchProducts()
      } else {
        const error = await response.json()
        alert('Error adding product: ' + error.message)
      }
    } catch (error) {
      console.error('Error adding product:', error)
      alert('Error adding product')
    }
  }

  const handleMenuClick = (menuItem) => {
    setActiveTab(menuItem)
  }

  const handleEditProduct = (productId) => {
    alert('Edit product ' + productId + ' - Feature coming soon!')
  }

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    const token = localStorage.getItem('auth_token')
    try {
      await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      alert('Product deleted successfully!')
      fetchProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product')
    }
  }

  if (loading) return <div className="loading">Loading admin dashboard...</div>

  return (
    <div className="app-with-sidebar">
      <Sidebar 
        user={user} 
        collapsed={sidebarCollapsed}
        activeTab={activeTab}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onMenuClick={handleMenuClick}
        onLogout={handleLogout}
        role="admin"
      />
      <main>
        <div className="admin-dashboard">
          <HeroBanner 
            title={
              activeTab === 'dashboard' ? 'Dashboard' :
              activeTab === 'users' ? 'Users' :
              activeTab === 'products' ? 'Products' :
              activeTab === 'orders' ? 'Orders' :
              'Administration Panel'
            }
            subtitle="Manage your e-commerce platform efficiently"
          />
          <h1>
            {activeTab === 'dashboard' && 'Dashboard'}
            {activeTab === 'users' && 'Users'}
            {activeTab === 'products' && 'Products'}
            {activeTab === 'orders' && 'Orders'}
          </h1>

          {activeTab === 'dashboard' && dashboard && (
            <>
              <div className="dashboard-overview">
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="stat-value">{dashboard.total_users}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Customers</h3>
                  <p className="stat-value">{dashboard.total_customers}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Products</h3>
                  <p className="stat-value">{dashboard.total_products}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Orders</h3>
                  <p className="stat-value">{dashboard.total_orders}</p>
                </div>
                <div className="stat-card highlight">
                  <h3>Total Revenue</h3>
                  <p className="stat-value">₱{parseFloat(dashboard.total_revenue || 0).toFixed(2)}</p>
                </div>
                <div className="stat-card info">
                  <h3>Pending Orders</h3>
                  <p className="stat-value">{dashboard.pending_orders}</p>
                </div>
              </div>

              <div style={{ marginTop: '40px' }}>
                <h2 style={{ marginBottom: '20px', fontSize: '1.8rem' }}>Available Products</h2>
                <div className="products-grid" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '20px',
                  marginTop: '20px'
                }}>
                  {products.length > 0 ? (
                    products.map(product => (
                      <div key={product.id} className="product-card" style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '15px',
                        textAlign: 'center',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        ':hover': { transform: 'translateY(-5px)' }
                      }}>
                        <div style={{
                          width: '100%',
                          height: '180px',
                          marginBottom: '10px',
                          borderRadius: '4px',
                          overflow: 'hidden',
                          backgroundColor: '#f5f5f5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <img
                            src={product.main_image_url || '/placeholder.jpg'}
                            alt={product.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                            onError={(e) => e.target.src = '/placeholder.jpg'}
                          />
                        </div>
                        <h3 style={{ fontSize: '1rem', margin: '10px 0 5px 0', color: '#333' }}>
                          {product.name}
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: '#999', margin: '0 0 10px 0' }}>
                          {product.brand}
                        </p>
                        <p style={{ fontSize: '1.2rem', color: '#27ae60', fontWeight: 'bold', margin: '10px 0' }}>
                          ₱{parseFloat(product.price || 0).toFixed(2)}
                        </p>
                        <p style={{ fontSize: '0.9rem', color: '#e74c3c', margin: '5px 0 15px 0' }}>
                          Stock: {product.stock_quantity || 0}
                        </p>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button 
                            className="btn-edit" 
                            onClick={() => handleEditProduct(product.id)}
                            style={{
                              backgroundColor: '#3498db',
                              color: 'white',
                              border: 'none',
                              padding: '8px 12px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.85rem'
                            }}
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            className="btn-delete" 
                            onClick={() => handleDeleteProduct(product.id)}
                            style={{
                              backgroundColor: '#e74c3c',
                              color: 'white',
                              border: 'none',
                              padding: '8px 12px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.85rem'
                            }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                      No products available
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

      {activeTab === 'users' && (
        <div className="users-section">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(userItem => (
                <tr key={userItem.id}>
                  <td>{userItem.name}</td>
                  <td>{userItem.email}</td>
                  <td><span className={`role-badge role-${userItem.role}`}>{userItem.role}</span></td>
                  <td><span className={`status-badge ${userItem.is_active ? 'active' : 'inactive'}`}>{userItem.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button className="btn-edit">Edit</button>
                    <button className="btn-delete">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="products-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>All Products</h3>
            <button 
              className="btn-add-product" 
              onClick={() => setShowAddProductForm(!showAddProductForm)}
              style={{
                backgroundColor: '#6c63ff',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              {showAddProductForm ? 'Cancel' : '➕ Add Product'}
            </button>
          </div>

          {showAddProductForm && (
            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #ddd'
            }}>
              <h4>Add New Product</h4>
              <form onSubmit={handleAddProduct}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <label>Product Name *</label>
                    <input
                      type="text"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                      required
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                  <div>
                    <label>Brand *</label>
                    <input
                      type="text"
                      value={newProduct.brand}
                      onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})}
                      required
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                  <div>
                    <label>Price *</label>
                    <input
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                      required
                      step="0.01"
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                  <div>
                    <label>Stock Quantity *</label>
                    <input
                      type="number"
                      value={newProduct.stock_quantity}
                      onChange={(e) => setNewProduct({...newProduct, stock_quantity: e.target.value})}
                      required
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                  <div>
                    <label>Category *</label>
                    <select
                      value={newProduct.category_id}
                      onChange={(e) => setNewProduct({...newProduct, category_id: e.target.value})}
                      required
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Color</label>
                    <input
                      type="text"
                      value={newProduct.color}
                      onChange={(e) => setNewProduct({...newProduct, color: e.target.value})}
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label>Description</label>
                    <textarea
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                      rows="3"
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label>Image URL</label>
                    <input
                      type="text"
                      value={newProduct.main_image_url}
                      onChange={(e) => setNewProduct({...newProduct, main_image_url: e.target.value})}
                      placeholder="https://"
                      style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}>
                    Save Product
                  </button>
                  <button type="button" onClick={() => setShowAddProductForm(false)} style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <table className="products-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map(product => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.brand}</td>
                    <td>₱{parseFloat(product.price || 0).toFixed(2)}</td>
                    <td>{product.stock_quantity || 0}</td>
                    <td><span className="status-badge">{product.status}</span></td>
                    <td>
                      <button className="btn-edit">✏️ Edit</button>
                      <button className="btn-delete">🗑️ Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="orders-section">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td>{order.order_number}</td>
                  <td>{order.user?.name}</td>
                  <td>₱{parseFloat(order.total_amount || 0).toFixed(2)}</td>
                  <td><span className="status-badge">{order.status}</span></td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-view">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
        </div>
        </main>
    </div>
  )
}

export default AdminDashboard
