'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import OrderCard from '@/components/OrderCard';
import { Order, Country } from '@/types';

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [countryFilter, setCountryFilter] = useState<Country | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const fetchOrders = async () => {
    if (!user) return;

    try {
      setLoading(true);
      let url = '/api/orders';
      const params = new URLSearchParams();
      
      if (countryFilter !== 'ALL' && user.role === 'ADMIN') {
        params.append('country', countryFilter);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setOrders(data.data);
      } else {
        setError(data.error || 'Failed to fetch orders');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user, countryFilter]);

  const handleCancelOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' })
      });

      const data = await response.json();

      if (data.success) {
        // Refresh orders
        fetchOrders();
      } else {
        setError(data.error || 'Failed to cancel order');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  if (authLoading || !user) {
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

  const statuses = ['ALL', 'PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
  const filteredOrders = statusFilter === 'ALL' 
    ? orders 
    : orders.filter(order => order.status === statusFilter);

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <main className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div>
            <h1 style={{
              fontSize: '2rem',
              fontWeight: 700,
              marginBottom: '0.5rem',
            }}>
              Orders 📋
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              {user.role === 'ADMIN' && 'View and manage all orders'}
              {user.role === 'MANAGER' && `Orders from ${user.country}`}
              {user.role === 'MEMBER' && 'Your order history'}
            </p>
          </div>

          {/* Country filter (Admin only) */}
          {user.role === 'ADMIN' && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {(['ALL', 'INDIA', 'AMERICA'] as const).map((country) => (
                <button
                  key={country}
                  onClick={() => setCountryFilter(country)}
                  className={countryFilter === country ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                >
                  {country === 'ALL' ? '🌍 All' : country === 'INDIA' ? '🇮🇳 India' : '🇺🇸 America'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Filter */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
        }}>
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={statusFilter === status ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
              style={{ whiteSpace: 'nowrap' }}
            >
              {status === 'ALL' ? 'All Orders' : status.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            padding: '1rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '0.75rem',
            color: '#f87171',
            marginBottom: '2rem',
          }}>
            {error}
            <button
              onClick={() => setError('')}
              style={{
                marginLeft: '1rem',
                background: 'none',
                border: 'none',
                color: '#f87171',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '200px' }} />
            ))}
          </div>
        )}

        {/* Orders List */}
        {!loading && filteredOrders.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onCancel={handleCancelOrder}
                currencySymbol={order.country === 'INDIA' ? '₹' : '$'}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredOrders.length === 0 && !error && (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: 'var(--text-secondary)',
          }}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>📋</span>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              marginBottom: '0.5rem',
              color: 'var(--text-primary)',
            }}>
              No orders found
            </h3>
            <p style={{ marginBottom: '1.5rem' }}>
              {statusFilter !== 'ALL' 
                ? `No ${statusFilter.toLowerCase().replace('_', ' ')} orders`
                : 'Start ordering from your favorite restaurants'}
            </p>
            <a href="/restaurants" className="btn btn-primary">
              Browse Restaurants
            </a>
          </div>
        )}

        {/* Order Stats */}
        {!loading && orders.length > 0 && (
          <div style={{
            marginTop: '3rem',
            padding: '1.5rem',
            background: 'var(--bg-card)',
            borderRadius: '1rem',
            border: '1px solid var(--border-color)',
          }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '1rem',
            }}>
              Order Statistics
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem',
            }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {orders.length}
                </span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Total Orders
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                  {orders.filter(o => o.status === 'DELIVERED').length}
                </span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Delivered
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
                  {orders.filter(o => ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY'].includes(o.status)).length}
                </span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  In Progress
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: '#f87171' }}>
                  {orders.filter(o => o.status === 'CANCELLED').length}
                </span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Cancelled
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
