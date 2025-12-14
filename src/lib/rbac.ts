import { Role, Country, PermissionCheck, User } from '@/types';

// Permission definitions for each role
const rolePermissions: Record<Role, string[]> = {
    ADMIN: [
        'view_restaurants',
        'view_menu',
        'create_order',
        'checkout_order',
        'cancel_order',
        'manage_payment_methods',
        'view_all_countries' // Admin can see all countries' data
    ],
    MANAGER: [
        'view_restaurants',
        'view_menu',
        'create_order',
        'checkout_order',
        'cancel_order'
    ],
    MEMBER: [
        'view_restaurants',
        'view_menu',
        'create_order'
    ]
};

// Check if a role has a specific permission
export const hasPermission = (role: Role, permission: string): boolean => {
    return rolePermissions[role]?.includes(permission) ?? false;
};

// Check if user can access a specific country's data
export const canAccessCountry = (user: Omit<User, 'password'>, targetCountry: Country): boolean => {
    // Admin can access all countries
    if (user.role === 'ADMIN') return true;

    // Other roles can only access their assigned country
    return user.country === targetCountry;
};

// Comprehensive permission check with country validation
export const checkAccess = (
    user: Omit<User, 'password'>,
    permission: string,
    targetCountry?: Country
): PermissionCheck => {
    // Check role permission
    if (!hasPermission(user.role, permission)) {
        return {
            allowed: false,
            reason: `Your role (${user.role}) does not have permission to ${permission.replace(/_/g, ' ')}`
        };
    }

    // Check country access if applicable
    if (targetCountry && !canAccessCountry(user, targetCountry)) {
        return {
            allowed: false,
            reason: `You can only access data from ${user.country}. Access to ${targetCountry} data is restricted.`
        };
    }

    return { allowed: true };
};

// Permission constants for easy reference
export const PERMISSIONS = {
    VIEW_RESTAURANTS: 'view_restaurants',
    VIEW_MENU: 'view_menu',
    CREATE_ORDER: 'create_order',
    CHECKOUT_ORDER: 'checkout_order',
    CANCEL_ORDER: 'cancel_order',
    MANAGE_PAYMENT_METHODS: 'manage_payment_methods',
    VIEW_ALL_COUNTRIES: 'view_all_countries'
} as const;

// Role-based feature access for UI rendering
export const canViewRestaurants = (role: Role): boolean => hasPermission(role, PERMISSIONS.VIEW_RESTAURANTS);
export const canViewMenu = (role: Role): boolean => hasPermission(role, PERMISSIONS.VIEW_MENU);
export const canCreateOrder = (role: Role): boolean => hasPermission(role, PERMISSIONS.CREATE_ORDER);
export const canCheckoutOrder = (role: Role): boolean => hasPermission(role, PERMISSIONS.CHECKOUT_ORDER);
export const canCancelOrder = (role: Role): boolean => hasPermission(role, PERMISSIONS.CANCEL_ORDER);
export const canManagePaymentMethods = (role: Role): boolean => hasPermission(role, PERMISSIONS.MANAGE_PAYMENT_METHODS);

// Get permissions summary for a role
export const getRolePermissionsSummary = (role: Role): { permission: string; allowed: boolean }[] => {
    const allPermissions = Object.values(PERMISSIONS);
    return allPermissions.map(permission => ({
        permission: permission.replace(/_/g, ' ').toUpperCase(),
        allowed: hasPermission(role, permission)
    }));
};
