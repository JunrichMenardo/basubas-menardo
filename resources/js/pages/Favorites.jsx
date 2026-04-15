import React, { useState, useEffect } from 'react'
import axios from 'axios'

function Favorites({ user }) {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) {
      fetchFavorites()
    }
  }, [user])

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('/api/favorites')
      setFavorites(response.data.data)
      setError(null)
    } catch (error) {
      console.error('Error fetching favorites:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const removeFavorite = async (productId) => {
    try {
      await axios.delete(`/api/favorites/${productId}`)
      setFavorites(favorites.filter(fav => fav.product_id !== productId))
    } catch (error) {
      console.error('Error removing favorite:', error)
    }
  }

  const addToCart = async (product) => {
    try {
      await axios.post('/api/cart/add', {
        product_id: product.id,
        size: 'M',
        quantity: 1
      })
      alert('Product added to cart!')
    } catch (error) {
      console.error('Error adding to cart:', error)
    }
  }

  if (loading) return <div className="loading">Loading favorites...</div>
  if (error) return <div className="error-message">{error}</div>

  return (
    <div className="favorites-page">
      <h1>My Favorites</h1>

      {favorites.length === 0 ? (
        <div className="no-favorites">
          <p>You haven't added any favorites yet</p>
          <a href="#/" className="btn-continue-shopping">Continue Shopping</a>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map(favorite => (
            <div key={favorite.id} className="favorite-card">
              <div className="product-image">
                <img
                  src={favorite.product.main_image_url || '/placeholder.jpg'}
                  alt={favorite.product.name}
                />
              </div>
              <div className="product-info">
                <h3>{favorite.product.name}</h3>
                <p className="brand">{favorite.product.brand}</p>
                <p className="category">{favorite.product.category?.name}</p>
                <p className="price">₱{favorite.product.price.toFixed(2)}</p>
                <p className="stock">Stock: {favorite.product.stock_quantity}</p>
                
                <div className="action-buttons">
                  <button
                    className="btn-add-cart"
                    onClick={() => addToCart(favorite.product)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="btn-remove-favorite"
                    onClick={() => removeFavorite(favorite.product_id)}
                  >
                    <i className="fas fa-heart-broken"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Favorites
