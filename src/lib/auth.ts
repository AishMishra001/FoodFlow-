import { User, Session } from '@/types';
import { findUserByEmail, validatePassword } from '@/data/users';

// Simple token generation (in production, use JWT)
export const generateToken = (userId: string): string => {
    return Buffer.from(`${userId}:${Date.now()}`).toString('base64');
};

// Decode token to get user ID
export const decodeToken = (token: string): string | null => {
    try {
        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [userId] = decoded.split(':');
        return userId;
    } catch {
        return null;
    }
};

// Authenticate user
export const authenticateUser = (email: string, password: string): Session | null => {
    const user = findUserByEmail(email);

    if (!user) return null;

    if (!validatePassword(user, password)) return null;

    const token = generateToken(user.id);

    // Return session without password
    const { password: _, ...userWithoutPassword } = user;

    return {
        user: userWithoutPassword,
        token
    };
};

// Validate session token
export const validateSession = (token: string): Omit<User, 'password'> | null => {
    const userId = decodeToken(token);
    if (!userId) return null;

    const user = require('@/data/users').findUserById(userId);
    if (!user) return null;

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
};

// Cookie name for auth token
export const AUTH_COOKIE_NAME = 'auth_token';

// Session duration (24 hours)
export const SESSION_DURATION = 24 * 60 * 60 * 1000;
