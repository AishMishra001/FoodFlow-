import { Order, PaymentMethod } from '@/types';

// In-memory orders storage (in production, this would be a database)
let orders: Order[] = [
    // Sample orders for demonstration
    {
        id: 'order-1',
        userId: 'user-4', // Thanos
        restaurantId: 'rest-1',
        restaurantName: 'Spice Garden',
        items: [
            { menuItemId: 'menu-1-1', menuItemName: 'Butter Chicken', quantity: 2, price: 350 },
            { menuItemId: 'menu-1-3', menuItemName: 'Garlic Naan', quantity: 4, price: 60 }
        ],
        totalAmount: 940,
        status: 'DELIVERED',
        paymentMethodId: 'pm-1',
        country: 'INDIA',
        createdAt: '2024-01-10T10:30:00Z',
        updatedAt: '2024-01-10T11:00:00Z'
    },
    {
        id: 'order-2',
        userId: 'user-6', // Travis
        restaurantId: 'rest-5',
        restaurantName: 'The Burger Joint',
        items: [
            { menuItemId: 'menu-5-1', menuItemName: 'Classic Cheeseburger', quantity: 2, price: 12.99 },
            { menuItemId: 'menu-5-4', menuItemName: 'French Fries', quantity: 2, price: 4.99 }
        ],
        totalAmount: 35.96,
        status: 'CONFIRMED',
        paymentMethodId: 'pm-3',
        country: 'AMERICA',
        createdAt: '2024-01-15T14:30:00Z',
        updatedAt: '2024-01-15T14:35:00Z'
    }
];

// In-memory payment methods storage
let paymentMethods: PaymentMethod[] = [
    {
        id: 'pm-1',
        userId: 'user-1', // Nick Fury (shared as default for org)
        type: 'CREDIT_CARD',
        cardNumber: '4242',
        cardHolderName: 'Nick Fury',
        isDefault: true,
        country: 'AMERICA'
    },
    {
        id: 'pm-2',
        userId: 'user-1',
        type: 'UPI',
        upiId: 'nickfury@upi',
        isDefault: false,
        country: 'INDIA'
    },
    {
        id: 'pm-3',
        userId: 'user-1',
        type: 'DEBIT_CARD',
        cardNumber: '1234',
        cardHolderName: 'SHIELD Corp',
        isDefault: false,
        country: 'AMERICA'
    },
    {
        id: 'pm-4',
        userId: 'user-1',
        type: 'NET_BANKING',
        bankName: 'State Bank of India',
        isDefault: false,
        country: 'INDIA'
    }
];

// Order CRUD operations
export const getAllOrders = (): Order[] => [...orders];

export const getOrdersByCountry = (country: 'INDIA' | 'AMERICA'): Order[] => {
    return orders.filter(o => o.country === country);
};

export const getOrdersByUser = (userId: string): Order[] => {
    return orders.filter(o => o.userId === userId);
};

export const getOrderById = (id: string): Order | undefined => {
    return orders.find(o => o.id === id);
};

export const createOrder = (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Order => {
    const newOrder: Order = {
        ...order,
        id: `order-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    orders.push(newOrder);
    return newOrder;
};

export const updateOrderStatus = (id: string, status: Order['status']): Order | null => {
    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex === -1) return null;

    orders[orderIndex] = {
        ...orders[orderIndex],
        status,
        updatedAt: new Date().toISOString()
    };
    return orders[orderIndex];
};

export const cancelOrder = (id: string): Order | null => {
    return updateOrderStatus(id, 'CANCELLED');
};

// Payment Methods CRUD operations
export const getAllPaymentMethods = (): PaymentMethod[] => [...paymentMethods];

export const getPaymentMethodsByCountry = (country: 'INDIA' | 'AMERICA'): PaymentMethod[] => {
    return paymentMethods.filter(pm => pm.country === country);
};

export const getPaymentMethodById = (id: string): PaymentMethod | undefined => {
    return paymentMethods.find(pm => pm.id === id);
};

export const createPaymentMethod = (pm: Omit<PaymentMethod, 'id'>): PaymentMethod => {
    const newPm: PaymentMethod = {
        ...pm,
        id: `pm-${Date.now()}`
    };
    paymentMethods.push(newPm);
    return newPm;
};

export const updatePaymentMethod = (id: string, updates: Partial<PaymentMethod>): PaymentMethod | null => {
    const pmIndex = paymentMethods.findIndex(pm => pm.id === id);
    if (pmIndex === -1) return null;

    paymentMethods[pmIndex] = {
        ...paymentMethods[pmIndex],
        ...updates
    };
    return paymentMethods[pmIndex];
};

export const deletePaymentMethod = (id: string): boolean => {
    const initialLength = paymentMethods.length;
    paymentMethods = paymentMethods.filter(pm => pm.id !== id);
    return paymentMethods.length < initialLength;
};

export const setDefaultPaymentMethod = (id: string, country: 'INDIA' | 'AMERICA'): PaymentMethod | null => {
    // Remove default from all payment methods in the same country
    paymentMethods = paymentMethods.map(pm => ({
        ...pm,
        isDefault: pm.country === country ? false : pm.isDefault
    }));

    // Set the new default
    return updatePaymentMethod(id, { isDefault: true });
};
