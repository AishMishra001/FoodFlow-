import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { findUserById } from '@/data/users';
import { getOrderById, cancelOrder, updateOrderStatus } from '@/data/orders';
import { checkAccess, PERMISSIONS, canAccessCountry } from '@/lib/rbac';

// GET - Fetch single order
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

        const order = getOrderById(id);

        if (!order) {
            return NextResponse.json(
                { success: false, error: 'Order not found' },
                { status: 404 }
            );
        }

        const { password: _, ...userWithoutPassword } = user;

        // Check access based on role and country
        if (user.role === 'MEMBER' && order.userId !== userId) {
            return NextResponse.json(
                { success: false, error: 'You can only view your own orders' },
                { status: 403 }
            );
        }

        if (user.role === 'MANAGER' && !canAccessCountry(userWithoutPassword, order.country)) {
            return NextResponse.json(
                { success: false, error: `You can only view orders from ${user.country}` },
                { status: 403 }
            );
        }

        return NextResponse.json({
            success: true,
            data: order
        });
    } catch (error) {
        console.error('Order fetch error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PATCH - Update order (cancel, update status)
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

        const order = getOrderById(id);

        if (!order) {
            return NextResponse.json(
                { success: false, error: 'Order not found' },
                { status: 404 }
            );
        }

        // Check country access
        if (!canAccessCountry(userWithoutPassword, order.country)) {
            return NextResponse.json(
                { success: false, error: `You can only manage orders from ${user.country}` },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { action, status } = body;

        // Handle cancel action
        if (action === 'cancel') {
            const permissionCheck = checkAccess(userWithoutPassword, PERMISSIONS.CANCEL_ORDER);
            if (!permissionCheck.allowed) {
                return NextResponse.json(
                    { success: false, error: permissionCheck.reason },
                    { status: 403 }
                );
            }

            // Check if order can be cancelled
            if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
                return NextResponse.json(
                    { success: false, error: 'This order cannot be cancelled' },
                    { status: 400 }
                );
            }

            const cancelledOrder = cancelOrder(id);
            return NextResponse.json({
                success: true,
                data: cancelledOrder,
                message: 'Order cancelled successfully'
            });
        }

        // Handle status update (Admin only for now)
        if (status && user.role === 'ADMIN') {
            const updatedOrder = updateOrderStatus(id, status);
            return NextResponse.json({
                success: true,
                data: updatedOrder,
                message: 'Order status updated successfully'
            });
        }

        return NextResponse.json(
            { success: false, error: 'Invalid action' },
            { status: 400 }
        );
    } catch (error) {
        console.error('Order update error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
