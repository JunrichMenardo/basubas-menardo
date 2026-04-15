// Route configuration
export const routes = {
  // Public routes
  login: {
    path: 'login',
    requiresAuth: false,
    name: 'Login'
  },
  register: {
    path: 'register',
    requiresAuth: false,
    name: 'Register'
  },
  
  // Customer routes
  home: {
    path: 'home',
    requiresAuth: true,
    roles: ['customer', 'admin'],
    name: 'Home'
  },
  'customer-dashboard': {
    path: 'customer-dashboard',
    requiresAuth: true,
    roles: ['customer'],
    name: 'Customer Dashboard'
  },
  product: {
    path: 'product',
    requiresAuth: true,
    roles: ['customer', 'admin'],
    name: 'Product Details'
  },
  cart: {
    path: 'cart',
    requiresAuth: true,
    roles: ['customer'],
    name: 'Shopping Cart'
  },
  orders: {
    path: 'orders',
    requiresAuth: true,
    roles: ['customer'],
    name: 'Order History'
  },
  favorites: {
    path: 'favorites',
    requiresAuth: true,
    roles: ['customer'],
    name: 'Favorites'
  },
  
  // Admin routes
  admin: {
    path: 'admin',
    requiresAuth: true,
    roles: ['admin'],
    name: 'Admin Dashboard'
  }
}

// Get default route based on user role
export const getDefaultRoute = (userRole) => {
  switch (userRole) {
    case 'admin':
      return 'admin'
    case 'customer':
      return 'customer-dashboard'
    default:
      return 'home'
  }
}

// Get login route
export const getLoginRoute = () => 'login'

// Check if route requires authentication
export const isRouteProtected = (routeName) => {
  const route = routes[routeName]
  return route && route.requiresAuth
}

// Check if user role is allowed for route
export const isRoleAllowed = (routeName, userRole) => {
  const route = routes[routeName]
  if (!route) return false
  if (!route.roles) return true
  return route.roles.includes(userRole)
}
