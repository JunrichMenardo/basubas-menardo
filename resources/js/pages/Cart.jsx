import React, { useState, useEffect } from 'react'
import axios from 'axios'

function Cart({ user }) {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [orderForm, setOrderForm] = useState({
    delivery_address: '',
    phone_number: '',
    payment_method: 'cod',
    notes: ''
  })
  const [showCheckout, setShowCheckout] = useState(false)

  useEffect(() => {
    if (user) {
      fetchCart()
    }
  }, [user])

  const fetchCart = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get('/api/cart')
      console.log('Cart response:', response.data)
      
      // Handle different response structures
      let cartData = response.data.data || {}
      if (!cartData.items) {
        cartData.items = []
      }
      if (!cartData.total_price) {
        cartData.total_price = 0
      }
      
      setCart(cartData)
    } catch (error) {
      console.error('Error fetching cart:', error.response?.data || error.message)
      setError('Failed to load cart. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return

    try {
      const response = await axios.put(`/api/cart/items/${itemId}`, { quantity })
      setCart(response.data.data)
    } catch (error) {
      console.error('Error updating quantity:', error)
    }
  }

  const removeItem = async (itemId) => {
    try {
      const response = await axios.delete(`/api/cart/items/${itemId}`)
      setCart(response.data.data)
    } catch (error) {
      console.error('Error removing item:', error)
    }
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()

    try {
      const response = await axios.post('/api/orders', orderForm)
      alert('Order placed successfully! Order #' + response.data.data.order_number)
      
      // Clear form and refresh cart
      setOrderForm({
        delivery_address: '',
        phone_number: '',
        payment_method: 'cod',
        notes: ''
      })
      setShowCheckout(false)
      
      // Refresh cart from backend to ensure it's cleared
      fetchCart()
    } catch (error) {
      console.error('Error placing order:', error)
      alert('Error placing order')
    }
  }

  if (loading) return <div className="loading">Loading cart...</div>

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>

      {error && <div className="error-message">{error}</div>}

      {!cart || !cart.items || cart.items.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <a href="#/" className="btn-continue">Continue Shopping</a>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-items">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Size</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.items && cart.items.map(item => {
                  const unitPrice = parseFloat(item.unit_price) || 0
                  const subtotal = parseFloat(item.subtotal) || 0
                  const productName = item.product?.name || 'Unknown Product'
                  const productImage = item.product?.main_image_url || item.product?.image || '/placeholder.jpg'
                  
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="product-name-cell">
                          <img
                            src={productImage}
                            alt={productName}
                            className="product-thumbnail"
                            onError={(e) => e.target.src = '/placeholder.jpg'}
                          />
                          <span>{productName}</span>
                        </div>
                      </td>
                      <td>{item.size || 'M'}</td>
                      <td>₱{unitPrice.toFixed(2)}</td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity || 1}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                          className="quantity-input"
                        />
                      </td>
                      <td>₱{subtotal.toFixed(2)}</td>
                      <td>
                        <button
                          className="btn-remove"
                          onClick={() => removeItem(item.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>
            {(() => {
              const subtotal = parseFloat(cart.total_price) || 0
              const tax = subtotal * 0.12
              const shipping = subtotal > 5000 ? 0 : 150
              const total = subtotal + tax + shipping
              
              return (
                <>
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>₱{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Tax (12%):</span>
                    <span>₱{tax.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping:</span>
                    <span>{subtotal > 5000 ? 'FREE' : '₱150.00'}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total:</span>
                    <span>₱{total.toFixed(2)}</span>
                  </div>
                </>
              )
            })()}

            <button
              className="btn-checkout"
              onClick={() => setShowCheckout(!showCheckout)}
            >
              {showCheckout ? 'Cancel Checkout' : 'Proceed to Checkout'}
            </button>
          </div>
        </div>
      )}

      {showCheckout && cart && cart.items.length > 0 && (
        <div className="checkout-form">
          <h2>Checkout</h2>
          <form onSubmit={handlePlaceOrder}>
            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                value={orderForm.delivery_address}
                onChange={(e) => setOrderForm({...orderForm, delivery_address: e.target.value})}
                required
                placeholder="Enter your delivery address"
              ></textarea>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={orderForm.phone_number}
                onChange={(e) => setOrderForm({...orderForm, phone_number: e.target.value})}
                required
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select
                value={orderForm.payment_method}
                onChange={(e) => setOrderForm({...orderForm, payment_method: e.target.value})}
              >
                <option value="cod">Cash on Delivery</option>
                <option value="stripe">Credit/Debit Card</option>
              </select>
            </div>

            <div className="form-group">
              <label>Additional Notes (Optional)</label>
              <textarea
                value={orderForm.notes}
                onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                placeholder="Enter any special instructions"
              ></textarea>
            </div>

            <button type="submit" className="btn-place-order">
              Place Order
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default Cart
