import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { findUserById } from '@/data/users';
import { getRestaurantsByCountry, restaurants } from '@/data/restaurants';
import { checkAccess, PERMISSIONS } from '@/lib/rbac';
import { Country } from '@/types';

export async function GET(request: NextRequest) {
    try {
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
        const permissionCheck = checkAccess(userWithoutPassword, PERMISSIONS.VIEW_RESTAURANTS);
        if (!permissionCheck.allowed) {
            return NextResponse.json(
                { success: false, error: permissionCheck.reason },
                { status: 403 }
            );
        }

        // Get country filter from query params
        const { searchParams } = new URL(request.url);
        const countryFilter = searchParams.get('country') as Country | null;

        let filteredRestaurants;

        // Admin can see all restaurants or filter by country
        if (user.role === 'ADMIN') {
            if (countryFilter) {
                filteredRestaurants = getRestaurantsByCountry(countryFilter);
            } else {
                filteredRestaurants = restaurants;
            }
        } else {
            // Managers and Members can only see restaurants from their country
            filteredRestaurants = getRestaurantsByCountry(user.country);
        }

        return NextResponse.json({
            success: true,
            data: filteredRestaurants,
            meta: {
                total: filteredRestaurants.length,
                userCountry: user.country,
                canViewAllCountries: user.role === 'ADMIN'
            }
        });
    } catch (error) {
        console.error('Restaurants fetch error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
