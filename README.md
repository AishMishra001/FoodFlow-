# FoodFlow - Role-Based Food Ordering Application

A full-stack web application built with **Next.js** that implements role-based access control (RBAC) and country-based data restrictions for a food ordering system.

## 🎯 Features

### Core Functionality
- **View Restaurants & Menu Items** - Browse restaurants and their menus
- **Create Orders** - Add food items to cart
- **Checkout & Pay** - Complete orders with payment methods
- **Cancel Orders** - Cancel pending/confirmed orders
- **Manage Payment Methods** - Add, update, and delete payment methods

### Role-Based Access Control (RBAC)

| Function | Admin | Manager | Member |
|----------|-------|---------|--------|
| View restaurants & menu items | ✅ | ✅ | ✅ |
| Create order (add food items) | ✅ | ✅ | ✅ |
| Place order (checkout & pay) | ✅ | ✅ | ❌ |
| Cancel order | ✅ | ✅ | ❌ |
| Update payment method | ✅ | ❌ | ❌ |
| Access all countries | ✅ | ❌ | ❌ |

### Country-Based Access (Bonus Feature)
- **Admin (Nick Fury)**: Can access data from both India and America
- **Managers & Members**: Can only access data from their assigned country
  - India: Captain Marvel (Manager), Thanos (Member), Thor (Member)
  - America: Captain America (Manager), Travis (Member)

## 👥 Demo Users

| Name | Email | Password | Role | Country |
|------|-------|----------|------|---------|
| Nick Fury | nick.fury@shield.com | admin123 | Admin | America (All Access) |
| Captain Marvel | captain.marvel@shield.com | manager123 | Manager | India |
| Captain America | captain.america@shield.com | manager123 | Manager | America |
| Thanos | thanos@shield.com | member123 | Member | India |
| Thor | thor@shield.com | member123 | Member | India |
| Travis | travis@shield.com | member123 | Member | America |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd food-ordering-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14+ (App Router), React, TypeScript
- **Styling**: Tailwind CSS + Custom CSS Variables
- **Backend**: Next.js API Routes
- **State Management**: React Context API
- **Authentication**: HTTP-only cookie-based sessions

### Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API Routes (Backend)
│   │   ├── auth/          # Authentication endpoints
│   │   ├── restaurants/   # Restaurant endpoints
│   │   ├── orders/        # Order endpoints
│   │   └── payment-methods/  # Payment endpoints
│   ├── dashboard/         # Dashboard page
│   ├── restaurants/       # Restaurant pages
│   ├── orders/            # Orders page
│   ├── cart/              # Shopping cart page
│   ├── payment-methods/   # Payment methods page
│   └── page.tsx           # Login page
├── components/            # Reusable UI components
├── context/               # React Context providers
├── data/                  # Mock data (users, restaurants, orders)
├── lib/                   # Utilities (auth, RBAC)
└── types/                 # TypeScript type definitions
```

### Key Design Decisions

1. **In-Memory Data Store**: For simplicity, data is stored in-memory. In production, this would be replaced with a database (PostgreSQL, MongoDB, etc.)

2. **Cookie-Based Auth**: Using HTTP-only cookies for security. Tokens are base64 encoded user IDs (in production, use JWT with proper signing)

3. **RBAC Implementation**: Permissions are defined per role in `/src/lib/rbac.ts` with helper functions for checking access

4. **Country-Based Filtering**: API endpoints automatically filter data based on user's country (unless Admin)

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Get current session |

### Restaurants

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/restaurants` | List restaurants (filtered by country) |
| GET | `/api/restaurants/:id` | Get restaurant with menu |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List orders (based on role/country) |
| POST | `/api/orders` | Create new order |
| GET | `/api/orders/:id` | Get order details |
| PATCH | `/api/orders/:id` | Update/cancel order |

### Payment Methods

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payment-methods` | List payment methods |
| POST | `/api/payment-methods` | Add payment method (Admin only) |
| PATCH | `/api/payment-methods/:id` | Update payment method (Admin only) |
| DELETE | `/api/payment-methods/:id` | Delete payment method (Admin only) |

## 🎨 UI/UX Features

- **Dark Theme**: Modern dark color scheme with accent colors
- **Responsive Design**: Works on desktop and mobile
- **Role Badges**: Visual indicators for user roles and countries
- **Permission Indicators**: Clear feedback when actions are not allowed
- **Quick Login**: Demo user buttons for easy testing
- **Loading States**: Skeleton loaders for better UX
- **Toast Notifications**: Success/error feedback

## 🔐 Security Considerations

- HTTP-only cookies prevent XSS attacks on tokens
- Server-side permission checks on all API endpoints
- Input validation on all forms
- Country-based data isolation

## 📊 Sample Data

### Restaurants (8 total)
- **India (4)**: Spice Garden, Dosa Palace, Tandoori Nights, Curry House
- **America (4)**: The Burger Joint, Pizza Paradise, BBQ Smokehouse, The Diner

### Menu Items
Each restaurant has 4 menu items with:
- Name, description, price
- Category (Main Course, Sides, Beverages, etc.)
- Veg/Non-veg indicator
- Availability status

## 🧪 Testing the RBAC

1. **Login as Nick Fury (Admin)**
   - Can see all restaurants (India + America)
   - Can manage payment methods
   - Can place and cancel orders

2. **Login as Captain Marvel (Manager - India)**
   - Can only see Indian restaurants
   - Can place and cancel orders
   - Cannot manage payment methods

3. **Login as Thanos (Member - India)**
   - Can only see Indian restaurants
   - Can add items to cart
   - Cannot checkout or cancel orders

4. **Login as Captain America (Manager - America)**
   - Can only see American restaurants
   - Cannot see Indian restaurants

## 📝 License

This project is for educational/assessment purposes.

---

Built with ❤️ using Next.js
