import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { findUserById } from '@/data/users';
import { getAllOrders, getOrdersByCountry, getOrdersByUser, createOrder } from '@/data/orders';
import { getRestaurantById, getMenuItemById } from '@/data/restaurants';
import { checkAccess, PERMISSIONS, canAccessCountry } from '@/lib/rbac';
import { Country } from '@/types';

// GET - Fetch orders
export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

        if (!token) {
            return NextResponse.json(
                { success: false, error: 'Not authenticated' },
                { status: 401 }
            );
        }

        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [userId] = decoded.split(':');
        const user = findUserById(userId);

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 401 }
            );
        }

        let orders;

        // Admin sees all orders (can filter by country)
        if (user.role === 'ADMIN') {
            const { searchParams } = new URL(request.url);
            const countryFilter = searchParams.get('country') as Country | null;

            if (countryFilter) {
                orders = getOrdersByCountry(countryFilter);
            } else {
                orders = getAllOrders();
            }
        }
        // Managers see orders from their country
        else if (user.role === 'MANAGER') {
            orders = getOrdersByCountry(user.country);
        }
        // Members only see their own orders
        else {
            orders = getOrdersByUser(userId);
        }

        return NextResponse.json({
            success: true,
            data: orders,
            meta: {
                total: orders.length,
                userRole: user.role,
                userCountry: user.country
            }
        });
    } catch (error) {
        console.error('Orders fetch error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST - Create new order (add to cart / confirm order)
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

        if (!token) {
            return NextResponse.json(
                { success: false, error: 'Not authenticated' },
                { status: 401 }
            );
        }

        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [userId] = decoded.split(':');
        const user = findUserById(userId);

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 401 }
            );
        }

        const { password: _, ...userWithoutPassword } = user;

        // Check permission to create order
        const permissionCheck = checkAccess(userWithoutPassword, PERMISSIONS.CREATE_ORDER);
        if (!permissionCheck.allowed) {
            return NextResponse.json(
                { success: false, error: permissionCheck.reason },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { restaurantId, items, paymentMethodId, checkout = false } = body;

        if (!restaurantId || !items || items.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Restaurant ID and items are required' },
                { status: 400 }
            );
        }

        // Validate restaurant exists and user has access
        const restaurant = getRestaurantById(restaurantId);
        if (!restaurant) {
            return NextResponse.json(
                { success: false, error: 'Restaurant not found' },
                { status: 404 }
            );
        }

        // Check country access
        if (!canAccessCountry(userWithoutPassword, restaurant.country)) {
            return NextResponse.json(
                { success: false, error: `You can only order from restaurants in ${user.country}` },
                { status: 403 }
            );
        }

        // If checkout is requested, check permission and require payment method
        if (checkout) {
            const checkoutPermission = checkAccess(userWithoutPassword, PERMISSIONS.CHECKOUT_ORDER);
            if (!checkoutPermission.allowed) {
                return NextResponse.json(
                    { success: false, error: checkoutPermission.reason },
                    { status: 403 }
                );
            }

            if (!paymentMethodId) {
                return NextResponse.json(
                    { success: false, error: 'Payment method is required for checkout' },
                    { status: 400 }
                );
            }
        }

        // Calculate total and prepare order items
        let totalAmount = 0;
        const orderItems = items.map((item: { menuItemId: string; quantity: number }) => {
            const menuItem = getMenuItemById(item.menuItemId);
            if (!menuItem) {
                throw new Error(`Menu item ${item.menuItemId} not found`);
            }
            const itemTotal = menuItem.price * item.quantity;
            totalAmount += itemTotal;
            return {
                menuItemId: item.menuItemId,
                menuItemName: menuItem.name,
                quantity: item.quantity,
                price: menuItem.price
            };
        });

        // Create order
        const order = createOrder({
            userId,
            restaurantId,
            restaurantName: restaurant.name,
            items: orderItems,
            totalAmount,
            status: checkout ? 'CONFIRMED' : 'PENDING',
            paymentMethodId: paymentMethodId || '',
            country: restaurant.country
        });

        return NextResponse.json({
            success: true,
            data: order,
            message: checkout ? 'Order placed successfully!' : 'Order created successfully!'
        });
    } catch (error) {
        console.error('Order creation error:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Internal server error' },
            { status: 500 }
        );
    }
}
