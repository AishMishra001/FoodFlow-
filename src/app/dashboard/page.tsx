'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { 
  canViewRestaurants, 
  canCreateOrder, 
  canCheckoutOrder, 
  canCancelOrder, 
  canManagePaymentMethods,
  getRolePermissionsSummary 
} from '@/lib/rbac';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div className="animate-pulse" style={{ fontSize: '1.5rem' }}>Loading...</div>
      </div>
    );
  }

  const roleClass = user.role === 'ADMIN' ? 'badge-admin' : user.role === 'MANAGER' ? 'badge-manager' : 'badge-member';
  const countryClass = user.country === 'INDIA' ? 'badge-india' : 'badge-america';
  const permissions = getRolePermissionsSummary(user.role);

  const quickActions = [
    {
      title: 'Browse Restaurants',
      description: 'View restaurants and menu items',
      icon: '🍽️',
      href: '/restaurants',
      enabled: canViewRestaurants(user.role),
      color: 'rgba(250, 69, 52, 0.2)',
    },
    {
      title: 'My Orders',
      description: 'View and manage your orders',
      icon: '📋',
      href: '/orders',
      enabled: true,
      color: 'rgba(59, 130, 246, 0.2)',
    },
    {
      title: 'Shopping Cart',
      description: 'View items in your cart',
      icon: '🛒',
      href: '/cart',
      enabled: canCreateOrder(user.role),
      color: 'rgba(16, 185, 129, 0.2)',
    },
    {
      title: 'Payment Methods',
      description: 'Manage payment options',
      icon: '💳',
      href: '/payment-methods',
      enabled: canManagePaymentMethods(user.role),
      color: 'rgba(139, 92, 246, 0.2)',
    },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <main className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Welcome Section */}
        <div style={{
          marginBottom: '3rem',
          padding: '2rem',
          background: 'radial-gradient(ellipse at top left, rgba(250, 69, 52, 0.15) 0%, transparent 50%)',
          borderRadius: '1.5rem',
          border: '1px solid var(--border-color)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            marginBottom: '1.5rem',
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              boxShadow: 'var(--shadow-glow)',
            }}>
              {user.name.charAt(0)}
            </div>
            <div>
              <h1 style={{
                fontSize: '2rem',
                fontWeight: 700,
                marginBottom: '0.5rem',
              }}>
                Welcome back, {user.name}! 👋
              </h1>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span className={`badge ${roleClass}`}>{user.role}</span>
                <span className={`badge ${countryClass}`}>
                  {user.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} {user.country}
                </span>
              </div>
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px' }}>
            {user.role === 'ADMIN' && 'As an Admin, you have full access to all features including managing payment methods and viewing data across all countries.'}
            {user.role === 'MANAGER' && `As a Manager in ${user.country}, you can browse restaurants, place orders, and cancel orders within your country.`}
            {user.role === 'MEMBER' && `As a Member in ${user.country}, you can browse restaurants and add items to your cart. Contact a Manager to complete checkout.`}
          </p>
        </div>

        {/* Quick Actions */}
        <section style={{ marginBottom: '3rem' }}>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
          }}>
            Quick Actions
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
          }}>
            {quickActions.filter(a => a.enabled).map((action) => (
              <Link
                key={action.href}
                href={action.href}
                style={{ textDecoration: 'none' }}
              >
                <div className="card" style={{
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '1rem',
                    background: action.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem',
                  }}>
                    {action.icon}
                  </div>
                  <div>
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      marginBottom: '0.25rem',
                    }}>
                      {action.title}
                    </h3>
                    <p style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                    }}>
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Your Permissions */}
        <section>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
          }}>
            Your Permissions
          </h2>

          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
            }}>
              {permissions.map((perm) => (
                <div
                  key={perm.permission}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    background: perm.allowed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    borderRadius: '0.75rem',
                    border: `1px solid ${perm.allowed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>
                    {perm.allowed ? '✅' : '❌'}
                  </span>
                  <span style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-primary)',
                    fontWeight: 500,
                  }}>
                    {perm.permission}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Country Access Info */}
        {user.role !== 'ADMIN' && (
          <section style={{ marginTop: '2rem' }}>
            <div className="card" style={{
              padding: '1.5rem',
              background: user.country === 'INDIA' 
                ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, transparent 50%)'
                : 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
              borderColor: user.country === 'INDIA' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(59, 130, 246, 0.3)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '2rem' }}>
                  {user.country === 'INDIA' ? '🇮🇳' : '🇺🇸'}
                </span>
                <div>
                  <h3 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '0.25rem',
                  }}>
                    Country-Based Access
                  </h3>
                  <p style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                  }}>
                    You can only access restaurants and orders from <strong>{user.country}</strong>. 
                    This is part of the relational access model.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
