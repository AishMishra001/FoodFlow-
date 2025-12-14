import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { findUserById } from '@/data/users';
import {
    getPaymentMethodById,
    updatePaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod
} from '@/data/orders';
import { checkAccess, PERMISSIONS, canAccessCountry } from '@/lib/rbac';

// GET - Fetch single payment method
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

        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [userId] = decoded.split(':');
        const user = findUserById(userId);

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 401 }
            );
        }

        const paymentMethod = getPaymentMethodById(id);

        if (!paymentMethod) {
            return NextResponse.json(
                { success: false, error: 'Payment method not found' },
                { status: 404 }
            );
        }

        const { password: _, ...userWithoutPassword } = user;

        // Check country access
        if (!canAccessCountry(userWithoutPassword, paymentMethod.country)) {
            return NextResponse.json(
                { success: false, error: `You can only view payment methods from ${user.country}` },
                { status: 403 }
            );
        }

        return NextResponse.json({
            success: true,
            data: paymentMethod
        });
    } catch (error) {
        console.error('Payment method fetch error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PATCH - Update payment method (Admin only)
export async function PATCH(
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

        const paymentMethod = getPaymentMethodById(id);

        if (!paymentMethod) {
            return NextResponse.json(
                { success: false, error: 'Payment method not found' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { setAsDefault, ...updates } = body;

        // Handle set as default
        if (setAsDefault) {
            const updatedPm = setDefaultPaymentMethod(id, paymentMethod.country);
            return NextResponse.json({
                success: true,
                data: updatedPm,
                message: 'Payment method set as default'
            });
        }

        // Handle other updates
        const updatedPm = updatePaymentMethod(id, updates);
        return NextResponse.json({
            success: true,
            data: updatedPm,
            message: 'Payment method updated successfully'
        });
    } catch (error) {
        console.error('Payment method update error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE - Delete payment method (Admin only)
export async function DELETE(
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

        const paymentMethod = getPaymentMethodById(id);

        if (!paymentMethod) {
            return NextResponse.json(
                { success: false, error: 'Payment method not found' },
                { status: 404 }
            );
        }

        const deleted = deletePaymentMethod(id);

        if (!deleted) {
            return NextResponse.json(
                { success: false, error: 'Failed to delete payment method' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Payment method deleted successfully'
        });
    } catch (error) {
        console.error('Payment method delete error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
