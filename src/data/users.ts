import { User } from '@/types';

// Pre-defined users as per the problem statement
export const users: User[] = [
    {
        id: 'user-1',
        name: 'Nick Fury',
        email: 'nick.fury@shield.com',
        password: 'admin123', // In production, this would be hashed
        role: 'ADMIN',
        country: 'AMERICA', // Admin has access to all countries
        avatar: '/avatars/nick-fury.png'
    },
    {
        id: 'user-2',
        name: 'Captain Marvel',
        email: 'captain.marvel@shield.com',
        password: 'manager123',
        role: 'MANAGER',
        country: 'INDIA',
        avatar: '/avatars/captain-marvel.png'
    },
    {
        id: 'user-3',
        name: 'Captain America',
        email: 'captain.america@shield.com',
        password: 'manager123',
        role: 'MANAGER',
        country: 'AMERICA',
        avatar: '/avatars/captain-america.png'
    },
    {
        id: 'user-4',
        name: 'Thanos',
        email: 'thanos@shield.com',
        password: 'member123',
        role: 'MEMBER',
        country: 'INDIA',
        avatar: '/avatars/thanos.png'
    },
    {
        id: 'user-5',
        name: 'Thor',
        email: 'thor@shield.com',
        password: 'member123',
        role: 'MEMBER',
        country: 'INDIA',
        avatar: '/avatars/thor.png'
    },
    {
        id: 'user-6',
        name: 'Travis',
        email: 'travis@shield.com',
        password: 'member123',
        role: 'MEMBER',
        country: 'AMERICA',
        avatar: '/avatars/travis.png'
    }
];

// Helper function to find user by email
export const findUserByEmail = (email: string): User | undefined => {
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
};

// Helper function to find user by ID
export const findUserById = (id: string): User | undefined => {
    return users.find(u => u.id === id);
};

// Helper function to validate password
export const validatePassword = (user: User, password: string): boolean => {
    return user.password === password; // In production, use bcrypt.compare
};
