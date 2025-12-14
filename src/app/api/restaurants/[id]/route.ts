import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { findUserById } from '@/data/users';
import { getRestaurantById, getMenuItemsByRestaurant } from '@/data/restaurants';
import { checkAccess, PERMISSIONS, canAccessCountry } from '@/lib/rbac';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

        if (!token) {
            return NextResponse.json(
                { success: false, error: 'Not authenticated' },
                { status: 401 }
            );
        }

        // Decode token and get user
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

        // Check permission
        const permissionCheck = checkAccess(userWithoutPassword, PERMISSIONS.VIEW_MENU);
        if (!permissionCheck.allowed) {
            return NextResponse.json(
                { success: false, error: permissionCheck.reason },
                { status: 403 }
            );
        }

        // Get restaurant
        const restaurant = getRestaurantById(id);

        if (!restaurant) {
            return NextResponse.json(
                { success: false, error: 'Restaurant not found' },
                { status: 404 }
            );
        }

        // Check country access (Managers and Members can only access their country's restaurants)
        if (!canAccessCountry(userWithoutPassword, restaurant.country)) {
            return NextResponse.json(
                { success: false, error: `You can only access restaurants from ${user.country}` },
                { status: 403 }
            );
        }

        // Get menu items for the restaurant
        const menuItems = getMenuItemsByRestaurant(id);

        return NextResponse.json({
            success: true,
            data: {
                restaurant,
                menuItems
            }
        });
    } catch (error) {
        console.error('Restaurant fetch error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
