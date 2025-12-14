// User roles
export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER';

// Countries for regional access
export type Country = 'INDIA' | 'AMERICA';

// User interface
export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // In production, this would be hashed
  role: Role;
  country: Country;
  avatar?: string;
}

// Restaurant interface
export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  rating: number;
  image: string;
  country: Country;
  address: string;
  deliveryTime: string;
}

// Menu item interface
export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isVeg: boolean;
  isAvailable: boolean;
}

// Cart item
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
}

// Order status
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

// Order interface
export interface Order {
  id: string;
  userId: string;
  restaurantId: string;
  restaurantName: string;
  items: {
    menuItemId: string;
    menuItemName: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethodId: string;
  country: Country;
  createdAt: string;
  updatedAt: string;
}

// Payment method interface
export interface PaymentMethod {
  id: string;
  userId: string;
  type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING';
  cardNumber?: string; // Last 4 digits only
  cardHolderName?: string;
  upiId?: string;
  bankName?: string;
  isDefault: boolean;
  country: Country;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Session/Auth types
export interface Session {
  user: Omit<User, 'password'>;
  token: string;
}

// Permission check result
export interface PermissionCheck {
  allowed: boolean;
  reason?: string;
}
