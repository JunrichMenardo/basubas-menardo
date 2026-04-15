import React, { useState, useEffect } from 'react'
import axios from 'axios'

function Home({ user, setCurrentPage }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    brand: '',
    minPrice: 0,
    maxPrice: 50000,
    sortBy: 'created_at',
    sortOrder: 'desc'
  })

  useEffect(() => {
    fetchCategories()
    fetchProducts()
    if (user?.role === 'customer') {
      fetchFavorites()
    }
  }, [filters])

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories')
      setCategories(response.data.data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        sort_by: filters.sortBy,
        sort_order: filters.sortOrder,
      }
      
      // Admin sees all products, others see only approved
      if (user?.role !== 'admin') {
        params.status = 'approved'
      }
      
      if (filters.search) params.search = filters.search
      if (filters.category) params.category = filters.category
      if (filters.brand) params.brand = filters.brand
      if (filters.minPrice) params.min_price = filters.minPrice
      if (filters.maxPrice) params.max_price = filters.maxPrice

      const response = await axios.get('/api/products', { params })
      console.log('Products response:', response.data)
      
      // Handle different response structures
      let productsData = []
      if (response.data && response.data.data) {
        if (Array.isArray(response.data.data)) {
          productsData = response.data.data
        } else if (response.data.data.data && Array.isArray(response.data.data.data)) {
          productsData = response.data.data.data
        }
      }
      
      setProducts(productsData)
    } catch (error) {
      console.error('Error fetching products:', error.response?.data || error.message)
      setError('Failed to load products. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAddToCart = async (productId) => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      alert('Please login first')
      return
    }

    try {
      await axios.post('/api/cart/add', {
        product_id: productId,
        size: 'M',
        quantity: 1
      })
      alert('Product added to cart!')
    } catch (error) {
      console.error('Error adding to cart:', error)
      alert('Failed to add to cart')
    }
  }

  const handleEditProduct = (productId) => {
    alert('Edit product ' + productId + ' - Feature coming soon!')
    // TODO: Implement edit product modal/page
  }

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    try {
      await axios.delete(`/api/products/${productId}`)
      alert('Product deleted successfully!')
      fetchProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product')
    }
  }

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('/api/favorites')
      setFavorites(response.data.data || [])
    } catch (error) {
      console.error('Error fetching favorites:', error)
    }
  }

  const handleToggleFavorite = async (productId) => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      alert('Please login first')
      return
    }

    const isFavorited = favorites.some(fav => fav.product_id === productId)

    try {
      if (isFavorited) {
        // Remove from favorites
        await axios.delete(`/api/favorites/${productId}`)
        setFavorites(favorites.filter(fav => fav.product_id !== productId))
      } else {
        // Add to favorites
        await axios.post('/api/favorites', { product_id: productId })
        fetchFavorites() // Refresh favorites list
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Failed to update favorites')
    }
  }

  const handleAddProduct = () => {
    alert('Add new product - Feature coming soon!')
    // TODO: Implement add product modal/page
  }

  return (
    <div className="home-page">
      <div className="hero-banner">
        <h1>Welcome to ShoeHub</h1>
        <p>Discover premium footwear for every occasion</p>
      </div>

      <div className="products-section">
        {/* Add Product Button for Admin */}
        {user?.role === 'admin' && (
          <div className="add-product-btn-container">
            <button className="btn-add-product" onClick={handleAddProduct}>
              ➕ Add New Product
            </button>
          </div>
        )}

        <div className="filters-sidebar">
          <div className="filter-group">
            <label>Search</label>
            <input
              type="text"
              placeholder="Search products..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Price Range</label>
            <div className="price-range">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            >
              <option value="created_at">Newest</option>
              <option value="price">Price</option>
              <option value="views">Popular</option>
            </select>
          </div>
        </div>

        <div className="products-grid">
          {loading ? (
            <div className="loading">Loading products...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : products && products.length > 0 ? (
            products.map(product => {
              const price = parseFloat(product.price) || 0
              return (
                <div key={product.id} className="product-card">
                  <div className="product-image">
                    <img
                      src={product.main_image_url || product.image || '/placeholder.jpg'}
                      alt={product.name || 'Product'}
                      onError={(e) => e.target.src = '/placeholder.jpg'}
                    />
                  </div>
                  <div className="product-info">
                    <h3>{product.name || 'Unnamed Product'}</h3>
                    <p className="brand">{product.brand || 'No Brand'}</p>
                    <p className="price">₱{price.toFixed(2)}</p>
                    <p className="stock">Stock: {product.stock_quantity || 0}</p>
                    
                    {/* Customer: Add to Cart | Admin: Edit/Delete */}
                    {user?.role === 'admin' ? (
                      <div className="product-actions">
                        <button
                          className="btn-edit"
                          onClick={() => handleEditProduct(product.id)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    ) : (
                      <div className="product-actions" style={{ display: 'flex', gap: '10px' }}>
                        <button
                          className="btn-add-cart"
                          onClick={() => handleAddToCart(product.id)}
                          style={{ flex: 1 }}
                        >
                          🛒 Add to Cart
                        </button>
                        <button
                          className="btn-favorite"
                          onClick={() => handleToggleFavorite(product.id)}
                          style={{
                            backgroundColor: favorites.some(fav => fav.product_id === product.id) ? '#ff6b6b' : '#ddd',
                            color: favorites.some(fav => fav.product_id === product.id) ? 'white' : '#333',
                            border: 'none',
                            padding: '10px 15px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '16px'
                          }}
                        >
                          {favorites.some(fav => fav.product_id === product.id) ? '❤️' : '🤍'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="no-products">No products found</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
