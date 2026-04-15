# ShoeHub E-Commerce Platform - Setup Guide

## Overview
ShoeHub is a comprehensive e-commerce platform for shoe sales built with Laravel 8 (API) and React 17 (Frontend). It features role-based access (Customer, Seller, Admin), shopping cart, order management, favorites, and an admin dashboard.

## Prerequisites
- PHP 8.0+
- Node.js 14+ and npm
- MySQL 5.7+
- Composer
- Git

## Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd menardo-basubas
```

### 2. Backend Setup

#### Install PHP Dependencies
```bash
composer install
```

#### Generate Application Key
```bash
cp .env.example .env
php artisan key:generate
```

#### Update Environment Variables
Edit `.env` and configure:
```env
APP_NAME=ShoeHub
APP_URL=http://localhost:8000
DB_DATABASE=shoehub
DB_USERNAME=root
DB_PASSWORD=your_password

SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

#### Database Migration
```bash
php artisan migrate
```

#### Create Storage Link
```bash
php artisan storage:link
```

### 3. Frontend Setup

#### Install JavaScript Dependencies
```bash
npm install
```

#### Build Assets (Development)
```bash
npm run dev
```

Or watch for changes:
```bash
npm run watch
```

For production:
```bash
npm run prod
```

## Running the Application

### Start Laravel Development Server
```bash
php artisan serve
```
Server runs at: `http://localhost:8000`

### Start Frontend Development (Optional - if using Hot Module Reload)
```bash
npm run hot
```

### Access the Application
- **URL**: `http://localhost:8000`
- **API**: `http://localhost:8000/api`

## File Structure

### Backend
```
app/
├── Http/
│   ├── Controllers/          # API Controllers
│   │   ├── AuthController.php
│   │   ├── ProductController.php
│   │   ├── CartController.php
│   │   ├── OrderController.php
│   │   ├── FavoriteController.php
│   │   ├── InquiryController.php
│   │   ├── SellerController.php
│   │   └── AdminController.php
│   ├── Middleware/           # Role-based middleware
│   │   ├── CheckRole.php
│   │   ├── EnsureAdmin.php
│   │   ├── EnsureSeller.php
│   │   └── EnsureCustomer.php
│   └── Kernel.php
├── Models/                   # Eloquent Models
│   ├── User.php
│   ├── Product.php
│   ├── Cart.php
│   ├── Order.php
│   └── ... (other models)
└── Providers/
    └── RouteServiceProvider.php
routes/
├── api.php                   # API routes (protected)
└── web.php                   # Web routes (SPA)
database/
├── migrations/               # Database migrations
├── factories/                # Model factories
└── seeders/                  # Database seeders
```

### Frontend
```
resources/
├── js/
│   ├── app.js               # Entry point
│   ├── bootstrap.js         # Axios configuration
│   ├── components/          # React components
│   │   ├── App.jsx
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   └── pages/               # Page components
│       ├── Home.jsx
│       ├── Cart.jsx
│       ├── ProductDetails.jsx
│       ├── OrderHistory.jsx
│       ├── Favorites.jsx
│       ├── SellerDashboard.jsx
│       └── AdminDashboard.jsx
├── sass/
│   ├── app.scss             # Main stylesheet
│   ├── _variables.scss      # CSS variables
│   ├── components/          # Component styles
│   └── pages/               # Page styles
└── views/
    ├── layouts/
    │   └── app.blade.php    # Main layout
    └── app.blade.php        # SPA container
```

## User Roles & Features

### Customer
- Browse products with filters (search, category, price, size)
- Add/remove products from favorites
- Manage shopping cart and checkout
- Place orders and track status
- Send inquiries to sellers
- View order history and delivery details

### Seller
- Access seller dashboard
- Add, edit, delete products
- Set product prices and sizes
- View sales and orders
- Respond to inquiries
- Track order fulfillment

### Admin
- Access admin dashboard with analytics
- Manage users (change roles, activate/deactivate)
- Approve/reject products
- Manage payment methods
- View all orders and manage statuses
- View sales reports and inventory

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Products
- `GET /api/products` - List products with filters
- `GET /api/products/{id}` - Get product details
- `POST /api/products` (Seller) - Create product
- `PUT /api/products/{id}` (Seller) - Update product
- `DELETE /api/products/{id}` (Seller) - Delete product

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/{id}` - Update cart item
- `DELETE /api/cart/items/{id}` - Remove item from cart

### Orders
- `POST /api/orders` - Create order from cart
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{id}` - Get order details
- `PUT /api/orders/{id}/status` (Admin) - Update order status

### Favorites
- `GET /api/favorites` - Get user's favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites/{id}` - Remove from favorites

### Admin
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/{id}/role` - Change user role
- `PUT /api/admin/users/{id}/status` - Activate/deactivate user
- `GET /api/admin/products/pending` - Pending product approvals
- `PUT /api/admin/products/{id}/approve` - Approve product
- `PUT /api/admin/products/{id}/reject` - Reject product

## Database Schema

Key Tables:
- `users` - User accounts with roles (customer, seller, admin)
- `products` - Product listings with seller association
- `product_sizes` - Product size inventory
- `product_images` - Product images
- `categories` - Product categories
- `carts` - User shopping carts
- `cart_items` - Items in cart with size selection
- `orders` - Customer orders
- `order_items` - Items in orders
- `payments` - Payment records
- `payment_methods` - Available payment methods
- `favorites` - User favorites
- `inquiries` - Customer inquiries to sellers
- `notifications` - System notifications

## Payment Integration (ToDo)

Payment methods ready to integrate:
- **Stripe** - Credit/Debit card payments
- **PayMongo** - Philippine payment gateway
- **Cash on Delivery** - COD option

Configure payment keys in `.env`:
```env
STRIPE_PUBLIC_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx

PAYMONGO_PUBLIC_KEY=pk_test_xxxxx
PAYMONGO_SECRET_KEY=sk_test_xxxxx
```

## Testing

### Run Tests
```bash
php artisan test
```

### Run Specific Test
```bash
php artisan test tests/Feature/AuthTest.php
```

## Deployment

### Production Build
```bash
npm run prod
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### Environment for Production
Set in `.env`:
```env
APP_DEBUG=false
APP_ENV=production
```

## Troubleshooting

### CORS Issues
- Ensure `SANCTUM_STATEFUL_DOMAINS` in `.env` matches your frontend domain
- Check `config/cors.php` allows frontend URL

### Asset Not Loading
- Run `npm run prod` or `npm run dev` to build assets
- Check that `public/mix-manifest.json` exists

### Database Connection Error
- Verify MySQL is running
- Check `.env` database credentials
- Run `php artisan migrate` after updating database

### Authentication Token Issues
- Clear browser localStorage
- Ensure token is stored correctly from login response
- Check `Authorization` header in API requests

## Additional Resources

- Laravel Documentation: https://laravel.com/docs
- React Documentation: https://react.dev
- Laravel Sanctum: https://laravel.com/docs/sanctum
- Stripe Docs: https://stripe.com/docs
- PayMongo Docs: https://developers.paymongo.com

## License

This project is private and confidential.

## Support

For issues or questions, please contact the development team.
