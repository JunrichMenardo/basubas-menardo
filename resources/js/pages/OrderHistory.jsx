import React, { useState, useEffect } from 'react'
import axios from 'axios'

function OrderHistory({ user }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders')
      setOrders(response.data.data.data || response.data.data || [])
      setError(null)
    } catch (error) {
      console.error('Error fetching orders:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      'pending': 'badge-warning',
      'processing': 'badge-info',
      'payment_received': 'badge-success',
      'shipped': 'badge-primary',
      'delivered': 'badge-success',
      'cancelled': 'badge-danger'
    }
    return statusClasses[status] || 'badge-secondary'
  }

  if (loading) return <div className="loading">Loading orders...</div>
  if (error) return <div className="error-message">{error}</div>

  return (
    <div className="orders-page">
      <h1>Order History</h1>

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet</p>
          <a href="#/" className="btn-continue-shopping">Continue Shopping</a>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.order_number}</h3>
                  <p className="order-date">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className={`status-badge ${getStatusBadge(order.status)}`}>
                  {order.status.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              <div className="order-body">
                <div className="order-info">
                  <p><strong>Subtotal:</strong> ₱{order.subtotal.toFixed(2)}</p>
                  <p><strong>Tax:</strong> ₱{order.tax.toFixed(2)}</p>
                  <p><strong>Shipping:</strong> ₱{order.shipping_fee.toFixed(2)}</p>
                  <p className="total"><strong>Total:</strong> ₱{order.total_amount.toFixed(2)}</p>
                </div>

                <div className="order-items-preview">
                  <p><strong>Items:</strong> {order.items.length}</p>
                  {order.items.slice(0, 2).map(item => (
                    <p key={item.id} className="item-preview">
                      • {item.product_name} x{item.quantity}
                    </p>
                  ))}
                  {order.items.length > 2 && (
                    <p className="item-preview">+ {order.items.length - 2} more</p>
                  )}
                </div>
              </div>

              <div className="order-footer">
                <button
                  className="btn-details"
                  onClick={() => setSelectedOrder(order.id === selectedOrder ? null : order.id)}
                >
                  {selectedOrder === order.id ? 'Hide Details' : 'View Details'}
                </button>
              </div>

              {selectedOrder === order.id && (
                <div className="order-details">
                  <h4>Order Items</h4>
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Size</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map(item => (
                        <tr key={item.id}>
                          <td>{item.product_name}</td>
                          <td>{item.size}</td>
                          <td>{item.quantity}</td>
                          <td>₱{item.unit_price.toFixed(2)}</td>
                          <td>₱{item.subtotal.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="delivery-info">
                    <h4>Delivery Information</h4>
                    <p><strong>Address:</strong> {order.delivery_address}</p>
                    <p><strong>Phone:</strong> {order.phone_number}</p>
                    <p><strong>Payment Method:</strong> {order.payment_method.toUpperCase()}</p>
                    {order.notes && <p><strong>Notes:</strong> {order.notes}</p>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrderHistory
