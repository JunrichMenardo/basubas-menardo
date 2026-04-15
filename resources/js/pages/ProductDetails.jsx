import React, { useState, useEffect } from 'react'
import HeroBanner from '../components/HeroBanner'

function ProductDetails() {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetchProduct()
  }, [])

  const fetchProduct = async () => {
    // This would normally get the product ID from URL params
    const productId = 1 // Placeholder
    try {
      const response = await fetch(`/api/products/${productId}`)
      if (response.ok) {
        const data = await response.json()
        setProduct(data.data)
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      alert('Please login first')
      return
    }

    try {
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          product_id: product.id,
          size: selectedSize,
          quantity: parseInt(quantity)
        })
      })

      if (response.ok) {
        alert('Product added to cart!')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
    }
  }

  if (loading) return <div className="loading">Loading product...</div>
  if (error) return <div className="error-message">{error}</div>
  if (!product) return <div className="error-message">Product not found</div>

  return (
    <div className="product-details-page">
      <HeroBanner 
        title="Product Details"
        subtitle="View full product information and add to your cart"
      />
      <div className="product-container">
        <div className="product-images">
          <div className="main-image">
            <img src={product.main_image_url || '/placeholder.jpg'} alt={product.name} />
          </div>
          <div className="thumbnail-images">
            {product.images && product.images.map(img => (
              <img key={img.id} src={img.image_url} alt={img.alt_text} />
            ))}
          </div>
        </div>

        <div className="product-details">
          <h1>{product.name}</h1>
          
          <div className="product-meta">
            <p className="brand">Brand: {product.brand}</p>
            <p className="category">Category: {product.category?.name}</p>
            <p className="color">Color: {product.color}</p>
            <p className="rating">Rating: {product.average_rating ? product.average_rating + '/5' : 'No ratings yet'}</p>
          </div>

          <div className="price-section">
            <h2 className="price">₱{product.price.toFixed(2)}</h2>
            <p className={`stock ${product.stock_quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
              {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
            </p>
          </div>

          <div className="description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="purchase-section">
            <div className="size-selection">
              <label>Select Size</label>
              <div className="sizes">
                {product.sizes && product.sizes.map(size => (
                  <button
                    key={size.id}
                    className={`size-btn ${selectedSize === size.size ? 'selected' : ''} ${size.quantity === 0 ? 'disabled' : ''}`}
                    onClick={() => size.quantity > 0 && setSelectedSize(size.size)}
                    disabled={size.quantity === 0}
                  >
                    {size.size}
                  </button>
                ))}
              </div>
            </div>

            <div className="quantity-selection">
              <label>Quantity</label>
              <input
                type="number"
                min="1"
                max={product.stock_quantity}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <button
              className="btn-add-to-cart-large"
              onClick={addToCart}
              disabled={product.stock_quantity === 0}
            >
              Add to Cart
            </button>

            <button className="btn-add-favorite">
              <i className="fas fa-heart"></i> Add to Favorites
            </button>
          </div>

          <div className="shipping-info">
            <h3>Shipping & Returns</h3>
            <ul>
              <li>Free shipping on orders over ₱5,000</li>
              <li>Easy 30-day returns</li>
              <li>Secure checkout</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetails
