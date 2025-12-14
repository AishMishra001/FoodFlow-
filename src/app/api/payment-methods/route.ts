import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { findUserById } from '@/data/users';
import {
    getAllPaymentMethods,
    getPaymentMethodsByCountry,
    createPaymentMethod
} from '@/data/orders';
import { checkAccess, PERMISSIONS } from '@/lib/rbac';
import { Country } from '@/types';

// GET - Fetch payment methods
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

        let paymentMethods;

        // Admin sees all payment methods
        if (user.role === 'ADMIN') {
            const { searchParams } = new URL(request.url);
            const countryFilter = searchParams.get('country') as Country | null;

            if (countryFilter) {
                paymentMethods = getPaymentMethodsByCountry(countryFilter);
            } else {
                paymentMethods = getAllPaymentMethods();
            }
        } else {
            // Others see only their country's payment methods
            paymentMethods = getPaymentMethodsByCountry(user.country);
        }

        return NextResponse.json({
            success: true,
            data: paymentMethods,
            meta: {
                total: paymentMethods.length,
                userRole: user.role,
                canManage: user.role === 'ADMIN'
            }
        });
    } catch (error) {
        console.error('Payment methods fetch error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST - Create new payment method (Admin only)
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

        // Check permission (Admin only)
        const permissionCheck = checkAccess(userWithoutPassword, PERMISSIONS.MANAGE_PAYMENT_METHODS);
        if (!permissionCheck.allowed) {
            return NextResponse.json(
                { success: false, error: permissionCheck.reason },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { type, cardNumber, cardHolderName, upiId, bankName, isDefault, country } = body;

        if (!type || !country) {
            return NextResponse.json(
                { success: false, error: 'Payment type and country are required' },
                { status: 400 }
            );
        }

        // Validate based on payment type
        if (['CREDIT_CARD', 'DEBIT_CARD'].includes(type) && (!cardNumber || !cardHolderName)) {
            return NextResponse.json(
                { success: false, error: 'Card number and holder name are required for card payments' },
                { status: 400 }
            );
        }

        if (type === 'UPI' && !upiId) {
            return NextResponse.json(
                { success: false, error: 'UPI ID is required for UPI payments' },
                { status: 400 }
            );
        }

        if (type === 'NET_BANKING' && !bankName) {
            return NextResponse.json(
                { success: false, error: 'Bank name is required for net banking' },
                { status: 400 }
            );
        }

        const paymentMethod = createPaymentMethod({
            userId,
            type,
            cardNumber: cardNumber ? cardNumber.slice(-4) : undefined,
            cardHolderName,
            upiId,
            bankName,
            isDefault: isDefault || false,
            country
        });

        return NextResponse.json({
            success: true,
            data: paymentMethod,
            message: 'Payment method added successfully'
        });
    } catch (error) {
        console.error('Payment method creation error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
