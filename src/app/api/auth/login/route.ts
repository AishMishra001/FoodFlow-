import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, AUTH_COOKIE_NAME, SESSION_DURATION } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: 'Email and password are required' },
                { status: 400 }
            );
        }

        const session = authenticateUser(email, password);

        if (!session) {
            return NextResponse.json(
                { success: false, error: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Create response with session data
        const response = NextResponse.json({
            success: true,
            data: session,
            message: `Welcome back, ${session.user.name}!`
        });

        // Set auth cookie
        response.cookies.set(AUTH_COOKIE_NAME, session.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: SESSION_DURATION / 1000, // Convert to seconds
            path: '/'
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
