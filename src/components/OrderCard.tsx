'use client';

import { Order } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { canCancelOrder } from '@/lib/rbac';
import { useState } from 'react';

interface OrderCardProps {
  order: Order;
  onCancel?: (orderId: string) => void;
  currencySymbol?: string;
}

export default function OrderCard({ order, onCancel, currencySymbol = '₹' }: OrderCardProps) {
  const { user } = useAuth();
  const [cancelling, setCancelling] = useState(false);

  const canCancel = user && canCancelOrder(user.role) && 
    !['DELIVERED', 'CANCELLED'].includes(order.status);

  const handleCancel = async () => {
    if (!onCancel) return;
    setCancelling(true);
    await onCancel(order.id);
    setCancelling(false);
  };

  const statusClass = `badge badge-${order.status.toLowerCase()}`;
  const countryClass = order.country === 'INDIA' ? 'badge-india' : 'badge-america';

  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="card animate-fade-in" style={{ padding: '1.5rem' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '1rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '0.25rem',
          }}>
            {order.restaurantName}
          </h3>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}>
            <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
            }}>
              Order #{order.id.slice(-8)}
            </span>
            <span className={countryClass}>{order.country === 'INDIA' ? '🇮🇳' : '🇺🇸'}</span>
          </div>
        </div>
        <span className={statusClass}>{order.status.replace('_', ' ')}</span>
      </div>

      {/* Order Items */}
      <div style={{ marginBottom: '1rem' }}>
        {order.items.map((item, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.5rem 0',
              borderBottom: index < order.items.length - 1 ? '1px dashed var(--border-color)' : 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{
                background: 'var(--bg-tertiary)',
                padding: '0.25rem 0.5rem',
                borderRadius: '0.375rem',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}>
                ×{item.quantity}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                {item.menuItemName}
              </span>
            </div>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {currencySymbol}{(item.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-color)',
      }}>
        <div>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            display: 'block',
          }}>
            {formattedDate}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              display: 'block',
            }}>
              Total
            </span>
            <span style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--accent-emerald)',
            }}>
              {currencySymbol}{order.totalAmount.toFixed(2)}
            </span>
          </div>
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="btn btn-danger btn-sm"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
