'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import { canCheckoutOrder } from '@/lib/rbac';
import { PaymentMethod } from '@/types';

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, updateQuantity, removeItem, clearCart, getTotal, restaurantId } = useCart();
  const router = useRouter();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const response = await fetch('/api/payment-methods');
        const data = await response.json();

        if (data.success) {
          setPaymentMethods(data.data);
          // Auto-select default payment method
          const defaultPm = data.data.find((pm: PaymentMethod) => pm.isDefault);
          if (defaultPm) {
            setSelectedPaymentMethod(defaultPm.id);
          } else if (data.data.length > 0) {
            setSelectedPaymentMethod(data.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch payment methods:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user && canCheckoutOrder(user.role)) {
      fetchPaymentMethods();
    }
  }, [user]);

  const handleCheckout = async () => {
    if (!user || !restaurantId || items.length === 0) return;
    if (!canCheckoutOrder(user.role)) {
      setError('You do not have permission to checkout. Please contact a Manager.');
      return;
    }

    if (!selectedPaymentMethod) {
      setError('Please select a payment method');
      return;
    }

    try {
      setCheckingOut(true);
      setError('');

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId,
          items: items.map(item => ({
            menuItemId: item.menuItem.id,
            quantity: item.quantity
          })),
          paymentMethodId: selectedPaymentMethod,
          checkout: true
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Order placed successfully! 🎉');
        clearCart();
        setTimeout(() => {
          router.push('/orders');
        }, 2000);
      } else {
        setError(data.error || 'Failed to place order');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setCheckingOut(false);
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

  const canCheckout = canCheckoutOrder(user.role);
  const total = getTotal();
  const currencySymbol = items.length > 0 && items[0].menuItem.price > 100 ? '₹' : '$';

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <main className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 700,
            marginBottom: '0.5rem',
          }}>
            Shopping Cart 🛒
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {items.length === 0 
              ? 'Your cart is empty'
              : `${items.length} item(s) from ${items[0]?.restaurantName}`}
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div style={{
            padding: '1rem',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '0.75rem',
            color: '#34d399',
            marginBottom: '2rem',
            textAlign: 'center',
          }}>
            {success}
          </div>
        )}

        {/* Error Message */}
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
          </div>
        )}

        {items.length === 0 && !success ? (
          /* Empty Cart */
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
          }}>
            <span style={{ fontSize: '5rem', display: 'block', marginBottom: '1.5rem' }}>🛒</span>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '0.5rem',
            }}>
              Your cart is empty
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              Browse restaurants and add items to get started
            </p>
            <Link href="/restaurants" className="btn btn-primary">
              Browse Restaurants
            </Link>
          </div>
        ) : !success && (
          /* Cart Content */
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 380px',
            gap: '2rem',
            alignItems: 'flex-start',
          }}>
            {/* Cart Items */}
            <div>
              <div className="card" style={{ padding: '1.5rem' }}>
                <h2 style={{
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  marginBottom: '1.5rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid var(--border-color)',
                }}>
                  Cart Items
                </h2>

                {items.map((item, index) => (
                  <div
                    key={item.menuItem.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem 0',
                      borderBottom: index < items.length - 1 ? '1px solid var(--border-color)' : 'none',
                    }}
                  >
                    {/* Item Icon */}
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '0.75rem',
                      background: 'var(--bg-tertiary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.75rem',
                      flexShrink: 0,
                    }}>
                      {item.menuItem.isVeg ? '🥬' : '🍖'}
                    </div>

                    {/* Item Details */}
                    <div style={{ flex: 1 }}>
                      <h3 style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        marginBottom: '0.25rem',
                      }}>
                        {item.menuItem.name}
                      </h3>
                      <p style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                      }}>
                        {currencySymbol}{item.menuItem.price.toFixed(2)} each
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      background: 'var(--bg-tertiary)',
                      borderRadius: '0.5rem',
                      padding: '0.25rem',
                    }}>
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '0.25rem 0.75rem' }}
                      >
                        –
                      </button>
                      <span style={{
                        fontWeight: 600,
                        minWidth: '1.5rem',
                        textAlign: 'center',
                      }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '0.25rem 0.75rem' }}
                      >
                        +
                      </button>
                    </div>

                    {/* Item Total */}
                    <span style={{
                      fontWeight: 600,
                      color: 'var(--accent-emerald)',
                      minWidth: '80px',
                      textAlign: 'right',
                    }}>
                      {currencySymbol}{(item.menuItem.price * item.quantity).toFixed(2)}
                    </span>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item.menuItem.id)}
                      className="btn btn-ghost btn-sm"
                      style={{ color: 'var(--text-muted)', padding: '0.5rem' }}
                    >
                      🗑️
                    </button>
                  </div>
                ))}

                {/* Clear Cart */}
                <div style={{
                  marginTop: '1.5rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-color)',
                }}>
                  <button
                    onClick={clearCart}
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Clear Cart
                  </button>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="card" style={{
              padding: '1.5rem',
              position: 'sticky',
              top: '100px',
            }}>
              <h2 style={{
                fontSize: '1.125rem',
                fontWeight: 600,
                marginBottom: '1.5rem',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-color)',
              }}>
                Order Summary
              </h2>

              {/* Subtotal */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
                color: 'var(--text-secondary)',
              }}>
                <span>Subtotal</span>
                <span>{currencySymbol}{total.toFixed(2)}</span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
                color: 'var(--text-secondary)',
              }}>
                <span>Delivery</span>
                <span style={{ color: 'var(--accent-emerald)' }}>FREE</span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '1rem',
                marginTop: '1rem',
                borderTop: '1px solid var(--border-color)',
                fontWeight: 700,
                fontSize: '1.25rem',
              }}>
                <span>Total</span>
                <span style={{ color: 'var(--accent-emerald)' }}>
                  {currencySymbol}{total.toFixed(2)}
                </span>
              </div>

              {/* Payment Method Selection */}
              {canCheckout && (
                <div style={{ marginTop: '1.5rem' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.5rem',
                  }}>
                    Payment Method
                  </label>
                  {loading ? (
                    <div className="skeleton" style={{ height: '44px' }} />
                  ) : paymentMethods.length > 0 ? (
                    <select
                      value={selectedPaymentMethod}
                      onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      className="input"
                    >
                      {paymentMethods.map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {pm.type === 'CREDIT_CARD' ? '💳' : pm.type === 'DEBIT_CARD' ? '💳' : pm.type === 'UPI' ? '📱' : '🏦'}{' '}
                          {pm.type.replace('_', ' ')} 
                          {pm.cardNumber && ` •••• ${pm.cardNumber}`}
                          {pm.upiId && ` (${pm.upiId})`}
                          {pm.bankName && ` - ${pm.bankName}`}
                          {pm.isDefault && ' ⭐'}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      No payment methods available. Contact Admin.
                    </p>
                  )}
                </div>
              )}

              {/* Checkout Button */}
              <div style={{ marginTop: '1.5rem' }}>
                {canCheckout ? (
                  <button
                    onClick={handleCheckout}
                    disabled={checkingOut || items.length === 0 || !selectedPaymentMethod}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                  >
                    {checkingOut ? 'Placing Order...' : 'Place Order'}
                  </button>
                ) : (
                  <div style={{
                    padding: '1rem',
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    borderRadius: '0.75rem',
                    textAlign: 'center',
                  }}>
                    <p style={{ color: '#fbbf24', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                      ⚠️ Checkout not available
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                      As a Member, you cannot checkout. Please contact a Manager to complete your order.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
