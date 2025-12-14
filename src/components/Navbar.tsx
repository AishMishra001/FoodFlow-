'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { usePathname } from 'next/navigation';
import { canCheckoutOrder, canManagePaymentMethods, canCancelOrder } from '@/lib/rbac';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { getItemCount } = useCart();
  const pathname = usePathname();
  const itemCount = getItemCount();

  if (!user) return null;

  const roleClass = user.role === 'ADMIN' ? 'badge-admin' : user.role === 'MANAGER' ? 'badge-manager' : 'badge-member';
  const countryClass = user.country === 'INDIA' ? 'badge-india' : 'badge-america';

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { href: '/restaurants', label: 'Restaurants', icon: '🍽️' },
    { href: '/orders', label: 'Orders', icon: '📋' },
  ];

  // Only show payment methods for Admin
  if (canManagePaymentMethods(user.role)) {
    navItems.push({ href: '/payment-methods', label: 'Payments', icon: '💳' });
  }

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      borderBottom: '1px solid var(--border-color)',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '72px',
      }}>
        {/* Logo */}
        <Link href="/dashboard" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          textDecoration: 'none',
        }}>
          <span style={{ fontSize: '1.75rem' }}>🍕</span>
          <span style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}>
            FoodFlow
          </span>
        </Link>

        {/* Navigation Links */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={pathname === item.href || pathname.startsWith(item.href + '/') ? 'btn btn-secondary' : 'btn btn-ghost'}
              style={{
                ...(pathname === item.href || pathname.startsWith(item.href + '/') ? {
                  background: 'var(--bg-card-hover)',
                  borderColor: 'var(--border-color-hover)',
                } : {}),
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}

          {/* Cart Button - Only show if user can checkout */}
          {(canCheckoutOrder(user.role) || itemCount > 0) && (
            <Link
              href="/cart"
              className="btn btn-secondary"
              style={{
                position: 'relative',
                ...(pathname === '/cart' ? {
                  background: 'var(--bg-card-hover)',
                  borderColor: 'var(--primary-500)',
                } : {}),
              }}
            >
              <span>🛒</span>
              <span>Cart</span>
              {itemCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'var(--gradient-primary)',
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  minWidth: '20px',
                  height: '20px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 10px rgba(250, 69, 52, 0.5)',
                }}>
                  {itemCount}
                </span>
              )}
            </Link>
          )}
        </div>

        {/* User Info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '0.25rem',
          }}>
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span className={`badge ${roleClass}`}>{user.role}</span>
              <span className={`badge ${countryClass}`}>{user.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} {user.country}</span>
            </div>
          </div>

          <button
            onClick={logout}
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--text-muted)' }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
