'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { canManagePaymentMethods } from '@/lib/rbac';
import { PaymentMethod, Country } from '@/types';

export default function PaymentMethodsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [countryFilter, setCountryFilter] = useState<Country | 'ALL'>('ALL');

  // Form state
  const [formData, setFormData] = useState({
    type: 'CREDIT_CARD' as PaymentMethod['type'],
    cardNumber: '',
    cardHolderName: '',
    upiId: '',
    bankName: '',
    country: 'INDIA' as Country,
    isDefault: false
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }

    if (user && !canManagePaymentMethods(user.role)) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  const fetchPaymentMethods = async () => {
    if (!user) return;

    try {
      setLoading(true);
      let url = '/api/payment-methods';
      if (countryFilter !== 'ALL') {
        url += `?country=${countryFilter}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setPaymentMethods(data.data);
      } else {
        setError(data.error || 'Failed to fetch payment methods');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && canManagePaymentMethods(user.role)) {
      fetchPaymentMethods();
    }
  }, [user, countryFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Payment method added successfully!');
        setShowAddModal(false);
        setFormData({
          type: 'CREDIT_CARD',
          cardNumber: '',
          cardHolderName: '',
          upiId: '',
          bankName: '',
          country: 'INDIA',
          isDefault: false
        });
        fetchPaymentMethods();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to add payment method');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const response = await fetch(`/api/payment-methods/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setAsDefault: true })
      });

      const data = await response.json();

      if (data.success) {
        fetchPaymentMethods();
      } else {
        setError(data.error || 'Failed to update payment method');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this payment method?')) return;

    try {
      const response = await fetch(`/api/payment-methods/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Payment method deleted');
        fetchPaymentMethods();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete payment method');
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

  if (!canManagePaymentMethods(user.role)) {
    return null;
  }

  const getPaymentIcon = (type: PaymentMethod['type']) => {
    switch (type) {
      case 'CREDIT_CARD': return '💳';
      case 'DEBIT_CARD': return '💳';
      case 'UPI': return '📱';
      case 'NET_BANKING': return '🏦';
      default: return '💰';
    }
  };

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
              Payment Methods 💳
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Manage organization payment methods
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {/* Country filter */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {(['ALL', 'INDIA', 'AMERICA'] as const).map((country) => (
                <button
                  key={country}
                  onClick={() => setCountryFilter(country)}
                  className={countryFilter === country ? 'btn btn-secondary btn-sm' : 'btn btn-ghost btn-sm'}
                >
                  {country === 'ALL' ? '🌍' : country === 'INDIA' ? '🇮🇳' : '🇺🇸'}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
            >
              + Add Payment Method
            </button>
          </div>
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
          <div className="grid-cards">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '180px' }} />
            ))}
          </div>
        )}

        {/* Payment Methods Grid */}
        {!loading && paymentMethods.length > 0 && (
          <div className="grid-cards">
            {paymentMethods.map((pm) => (
              <div
                key={pm.id}
                className="card"
                style={{
                  padding: '1.5rem',
                  position: 'relative',
                  ...(pm.isDefault ? {
                    borderColor: 'var(--accent-gold)',
                    boxShadow: '0 0 20px rgba(245, 158, 11, 0.1)',
                  } : {}),
                }}
              >
                {/* Default Badge */}
                {pm.isDefault && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'var(--gradient-gold)',
                      color: 'white',
                      fontSize: '0.625rem',
                      fontWeight: 600,
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      textTransform: 'uppercase',
                    }}
                  >
                    Default
                  </span>
                )}

                {/* Payment Type Icon */}
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '1rem',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.75rem',
                  marginBottom: '1rem',
                }}>
                  {getPaymentIcon(pm.type)}
                </div>

                {/* Payment Details */}
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '0.5rem',
                }}>
                  {pm.type.replace('_', ' ')}
                </h3>

                <div style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '1rem',
                }}>
                  {pm.cardNumber && <p>•••• •••• •••• {pm.cardNumber}</p>}
                  {pm.cardHolderName && <p>{pm.cardHolderName}</p>}
                  {pm.upiId && <p>{pm.upiId}</p>}
                  {pm.bankName && <p>{pm.bankName}</p>}
                </div>

                {/* Country Badge */}
                <span className={pm.country === 'INDIA' ? 'badge badge-india' : 'badge badge-america'}>
                  {pm.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} {pm.country}
                </span>

                {/* Actions */}
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginTop: '1rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-color)',
                }}>
                  {!pm.isDefault && (
                    <button
                      onClick={() => handleSetDefault(pm.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(pm.id)}
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#f87171' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && paymentMethods.length === 0 && !error && (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: 'var(--text-secondary)',
          }}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>💳</span>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              marginBottom: '0.5rem',
              color: 'var(--text-primary)',
            }}>
              No payment methods found
            </h3>
            <p style={{ marginBottom: '1.5rem' }}>
              Add a payment method to enable checkout
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
            >
              + Add Payment Method
            </button>
          </div>
        )}

        {/* Add Payment Method Modal */}
        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: 600,
                marginBottom: '1.5rem',
              }}>
                Add Payment Method
              </h2>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Type */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.5rem',
                  }}>
                    Payment Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as PaymentMethod['type'] })}
                    className="input"
                  >
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="DEBIT_CARD">Debit Card</option>
                    <option value="UPI">UPI</option>
                    <option value="NET_BANKING">Net Banking</option>
                  </select>
                </div>

                {/* Country */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.5rem',
                  }}>
                    Country
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value as Country })}
                    className="input"
                  >
                    <option value="INDIA">🇮🇳 India</option>
                    <option value="AMERICA">🇺🇸 America</option>
                  </select>
                </div>

                {/* Card Fields */}
                {['CREDIT_CARD', 'DEBIT_CARD'].includes(formData.type) && (
                  <>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '0.5rem',
                      }}>
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={formData.cardNumber}
                        onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                        className="input"
                        placeholder="1234 5678 9012 3456"
                        maxLength={16}
                        required
                      />
                    </div>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '0.5rem',
                      }}>
                        Card Holder Name
                      </label>
                      <input
                        type="text"
                        value={formData.cardHolderName}
                        onChange={(e) => setFormData({ ...formData, cardHolderName: e.target.value })}
                        className="input"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </>
                )}

                {/* UPI Field */}
                {formData.type === 'UPI' && (
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '0.5rem',
                    }}>
                      UPI ID
                    </label>
                    <input
                      type="text"
                      value={formData.upiId}
                      onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                      className="input"
                      placeholder="username@upi"
                      required
                    />
                  </div>
                )}

                {/* Net Banking Field */}
                {formData.type === 'NET_BANKING' && (
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '0.5rem',
                    }}>
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="input"
                      placeholder="State Bank of India"
                      required
                    />
                  </div>
                )}

                {/* Default Checkbox */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  />
                  <label htmlFor="isDefault" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Set as default for this country
                  </label>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    {submitting ? 'Adding...' : 'Add Payment Method'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
