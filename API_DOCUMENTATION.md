# ShoeHub API Documentation

## Base URL
```
http://localhost:8000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer {token}
```

Tokens are obtained from login endpoint and stored in localStorage on the client.

## Response Format
All responses are JSON:

### Success Response (200)
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "message": "Error description",
  "errors": { /* validation errors */ }
}
```

---

## Authentication Endpoints

### Register
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}
```

### Login
**POST** `/auth/login`

Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}
```

### Get Current User
**GET** `/auth/me` [Protected]

Get authenticated user's profile.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Logout
**POST** `/auth/logout` [Protected]

Logout the current user.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Product Endpoints

### List Products
**GET** `/products`

List all products with optional filters.

**Query Parameters:**
- `search` - Search by product name (string)
- `category` - Filter by category ID (integer)
- `brand` - Filter by brand (string)
- `min_price` - Minimum price (decimal)
- `max_price` - Maximum price (decimal)
- `size` - Filter by size (string)
- `color` - Filter by color (string)
- `sort` - Sort by: `newest`, `price_asc`, `price_desc` (string)
- `page` - Pagination page (integer)
- `per_page` - Items per page, default 15 (integer)

**Example:**
```
GET /products?category=1&min_price=100&max_price=500&sort=price_asc&page=1
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "name": "Air Jordan 1",
        "description": "Classic basketball shoe",
        "price": 129.99,
        "brand": "Nike",
        "category_id": 1,
        "main_image_url": "http://localhost:8000/storage/products/img1.jpg",
        "seller_id": 2,
        "is_approved": true,
        "sizes": [
          {"size": "7", "stock": 5},
          {"size": "8", "stock": 3}
        ]
      }
    ],
    "total": 150,
    "last_page": 10
  }
}
```

### Get Product Detail
**GET** `/products/{id}`

Get full details of a specific product.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Air Jordan 1",
    "description": "Classic basketball shoe",
    "price": 129.99,
    "brand": "Nike",
    "category": {
      "id": 1,
      "name": "Basketball"
    },
    "seller": {
      "id": 2,
      "name": "Nike Store"
    },
    "main_image_url": "http://localhost:8000/storage/products/img1.jpg",
    "images": [
      "http://localhost:8000/storage/products/img1.jpg",
      "http://localhost:8000/storage/products/img2.jpg"
    ],
    "sizes": [
      {"size": "7", "stock": 5},
      {"size": "8", "stock": 3},
      {"size": "9", "stock": 0}
    ],
    "colors": ["Red", "Black", "White"]
  }
}
```

### Create Product [Seller]
**POST** `/products` [Protected | Seller Only]

Create a new product listing.

**Request Body:**
```json
{
  "name": "Air Jordan 1",
  "description": "Classic basketball shoe",
  "price": 129.99,
  "brand": "Nike",
  "category_id": 1,
  "main_image_url": "url_or_base64",
  "sizes": [
    {"size": "7", "stock": 5},
    {"size": "8", "stock": 3}
  ],
  "colors": ["Red", "Black"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Air Jordan 1",
    "seller_id": 2,
    "is_approved": false,
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "Product created successfully. Awaiting admin approval."
}
```

### Update Product [Seller]
**PUT** `/products/{id}` [Protected | Seller Only]

Update an existing product.

**Request Body:** Same as Create Product

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated successfully"
}
```

### Delete Product [Seller]
**DELETE** `/products/{id}` [Protected | Seller Only]

Delete a product listing.

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

### Get Categories
**GET** `/products/categories`

Get all product categories.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {"id": 1, "name": "Basketball"},
    {"id": 2, "name": "Running"},
    {"id": 3, "name": "Casual"}
  ]
}
```

### Get Brands
**GET** `/products/brands`

Get all product brands.

**Response (200):**
```json
{
  "success": true,
  "data": ["Nike", "Adidas", "Puma", "Converse"]
}
```

---

## Cart Endpoints

### Get Cart
**GET** `/cart` [Protected]

Get the current user's shopping cart.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 1,
    "items": [
      {
        "id": 1,
        "product_id": 1,
        "product_name": "Air Jordan 1",
        "size": "8",
        "quantity": 2,
        "price": 129.99,
        "subtotal": 259.98,
        "image": "http://localhost:8000/storage/products/img1.jpg"
      }
    ],
    "subtotal": 259.98,
    "shipping": 10.00,
    "tax": 21.00,
    "total": 290.98
  }
}
```

### Add to Cart
**POST** `/cart/items` [Protected]

Add a product to cart.

**Request Body:**
```json
{
  "product_id": 1,
  "size": "8",
  "quantity": 2
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "cart_id": 1,
    "product_id": 1,
    "quantity": 2,
    "size": "8"
  },
  "message": "Product added to cart"
}
```

### Update Cart Item
**PUT** `/cart/items/{id}` [Protected]

Update quantity of an item in cart.

**Request Body:**
```json
{
  "quantity": 3
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Cart item updated"
}
```

### Remove from Cart
**DELETE** `/cart/items/{id}` [Protected]

Remove an item from cart.

**Response (200):**
```json
{
  "success": true,
  "message": "Item removed from cart"
}
```

---

## Order Endpoints

### Create Order
**POST** `/orders` [Protected]

Create an order from cart.

**Request Body:**
```json
{
  "delivery_address": "123 Main St, City, State 12345",
  "delivery_phone": "+1234567890",
  "payment_method_id": 1,
  "notes": "Please deliver before 5pm"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "order_number": "ORD-2024-001",
    "user_id": 1,
    "status": "pending",
    "total": 290.98,
    "items": [
      {
        "product_id": 1,
        "product_name": "Air Jordan 1",
        "size": "8",
        "quantity": 2,
        "price": 129.99,
        "subtotal": 259.98
      }
    ],
    "delivery_address": "123 Main St, City, State 12345",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "Order placed successfully"
}
```

### Get User Orders
**GET** `/orders` [Protected]

Get all orders for the current user.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "order_number": "ORD-2024-001",
      "status": "pending",
      "total": 290.98,
      "items_count": 1,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Get Order Detail
**GET** `/orders/{id}` [Protected]

Get full details of a specific order.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "order_number": "ORD-2024-001",
    "user_id": 1,
    "status": "processing",
    "total": 290.98,
    "items": [
      {
        "product_id": 1,
        "product_name": "Air Jordan 1",
        "size": "8",
        "quantity": 2,
        "price": 129.99,
        "subtotal": 259.98
      }
    ],
    "delivery_address": "123 Main St",
    "delivery_phone": "+1234567890",
    "payment_status": "paid",
    "tracking_number": "TRACK123456",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Update Order Status [Admin]
**PUT** `/orders/{id}/status` [Protected | Admin Only]

Update order status.

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Allowed statuses:** `pending`, `processing`, `shipped`, `delivered`, `cancelled`

**Response (200):**
```json
{
  "success": true,
  "message": "Order status updated to shipped"
}
```

---

## Favorite Endpoints

### Get Favorites
**GET** `/favorites` [Protected]

Get user's favorite products.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "product_id": 1,
      "product": {
        "id": 1,
        "name": "Air Jordan 1",
        "price": 129.99,
        "image": "http://localhost:8000/storage/products/img1.jpg"
      }
    }
  ]
}
```

### Add to Favorites
**POST** `/favorites` [Protected]

Add a product to favorites.

**Request Body:**
```json
{
  "product_id": 1
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Added to favorites"
}
```

### Remove from Favorites
**DELETE** `/favorites/{id}` [Protected]

Remove from favorites.

**Response (200):**
```json
{
  "success": true,
  "message": "Removed from favorites"
}
```

---

## Admin Endpoints

### Get All Users
**GET** `/admin/users` [Protected | Admin Only]

Get all system users.

**Query Parameters:**
- `role` - Filter by role: `customer`, `seller`, `admin`
- `status` - Filter by status: `active`, `inactive`
- `page` - Pagination page

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Update User Role
**PUT** `/admin/users/{id}/role` [Protected | Admin Only]

Change user role.

**Request Body:**
```json
{
  "role": "seller"
}
```

**Allowed roles:** `customer`, `seller`, `admin`

**Response (200):**
```json
{
  "success": true,
  "message": "User role updated to seller"
}
```

### Toggle User Status
**PUT** `/admin/users/{id}/status` [Protected | Admin Only]

Activate or deactivate user.

**Request Body:**
```json
{
  "is_active": false
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User status updated"
}
```

### Get Pending Products
**GET** `/admin/products/pending` [Protected | Admin Only]

Get products awaiting approval.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Air Jordan 1",
      "seller": {
        "id": 2,
        "name": "Nike Store"
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Approve Product
**PUT** `/admin/products/{id}/approve` [Protected | Admin Only]

Approve a product for sale.

**Response (200):**
```json
{
  "success": true,
  "message": "Product approved"
}
```

### Reject Product
**PUT** `/admin/products/{id}/reject` [Protected | Admin Only]

Reject a product.

**Request Body:**
```json
{
  "reason": "Images not clear"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product rejected"
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 422 | Unprocessable Entity - Validation failed |
| 500 | Internal Server Error |

---

## Rate Limiting
API endpoints are rate limited to 60 requests per minute per IP address.

## CORS
Cross-Origin requests are allowed from:
- `localhost:3000` (development)
- `localhost:8000` (development)
- Production domains (configured in `.env`)
