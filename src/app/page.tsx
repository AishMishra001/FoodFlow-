'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

// Predefined users for quick login
const quickLoginUsers = [
  { name: 'Nick Fury', email: 'nick.fury@shield.com', password: 'admin123', role: 'ADMIN', country: 'AMERICA' },
  { name: 'Captain Marvel', email: 'captain.marvel@shield.com', password: 'manager123', role: 'MANAGER', country: 'INDIA' },
  { name: 'Captain America', email: 'captain.america@shield.com', password: 'manager123', role: 'MANAGER', country: 'AMERICA' },
  { name: 'Thanos', email: 'thanos@shield.com', password: 'member123', role: 'MEMBER', country: 'INDIA' },
  { name: 'Thor', email: 'thor@shield.com', password: 'member123', role: 'MEMBER', country: 'INDIA' },
  { name: 'Travis', email: 'travis@shield.com', password: 'member123', role: 'MEMBER', country: 'AMERICA' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !authLoading) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      router.push('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
    
    setLoading(false);
  };

  const handleQuickLogin = async (userEmail: string, userPassword: string) => {
    setEmail(userEmail);
    setPassword(userPassword);
    setError('');
    setLoading(true);

    const result = await login(userEmail, userPassword);
    
    if (result.success) {
      router.push('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
    
    setLoading(false);
  };

  if (authLoading) {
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

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      background: 'radial-gradient(ellipse at top, rgba(250, 69, 52, 0.1) 0%, transparent 50%)',
    }}>
      {/* Logo */}
      <div style={{
        textAlign: 'center',
        marginBottom: '3rem',
      }}>
        <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>🍕</span>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 700,
          background: 'var(--gradient-primary)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem',
        }}>
          FoodFlow
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Role-Based Food Ordering App
        </p>
      </div>

      {/* Login Form */}
      <div className="card" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '2rem',
      }}>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 600,
          marginBottom: '1.5rem',
          textAlign: 'center',
        }}>
          Sign In
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              marginBottom: '0.5rem',
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="Enter your email"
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
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div style={{
              padding: '0.75rem',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '0.5rem',
              color: '#f87171',
              fontSize: '0.875rem',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ marginTop: '0.5rem' }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>

      {/* Quick Login */}
      <div style={{
        width: '100%',
        maxWidth: '800px',
        marginTop: '3rem',
      }}>
        <h3 style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          textAlign: 'center',
          marginBottom: '1.5rem',
        }}>
          Quick Login (Demo Users)
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
        }}>
          {quickLoginUsers.map((u) => {
            const roleClass = u.role === 'ADMIN' ? 'badge-admin' : u.role === 'MANAGER' ? 'badge-manager' : 'badge-member';
            const countryClass = u.country === 'INDIA' ? 'badge-india' : 'badge-america';

            return (
              <button
                key={u.email}
                onClick={() => handleQuickLogin(u.email, u.password)}
                disabled={loading}
                className="card"
                style={{
                  padding: '1rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-card)',
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '0.5rem',
                }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</span>
                  <span className={`badge ${roleClass}`}>{u.role}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</span>
                  <span className={`badge ${countryClass}`}>
                    {u.country === 'INDIA' ? '🇮🇳' : '🇺🇸'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Permission Matrix */}
      <div style={{
        width: '100%',
        maxWidth: '800px',
        marginTop: '3rem',
      }}>
        <h3 style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          textAlign: 'center',
          marginBottom: '1.5rem',
        }}>
          Role Permissions Matrix
        </h3>

        <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Function</th>
                <th style={{ textAlign: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Admin</th>
                <th style={{ textAlign: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Manager</th>
                <th style={{ textAlign: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Member</th>
              </tr>
            </thead>
            <tbody>
              {[
                { fn: 'View Restaurants & Menu', admin: true, manager: true, member: true },
                { fn: 'Create Order (Add Items)', admin: true, manager: true, member: true },
                { fn: 'Checkout & Pay', admin: true, manager: true, member: false },
                { fn: 'Cancel Order', admin: true, manager: true, member: false },
                { fn: 'Manage Payment Methods', admin: true, manager: false, member: false },
                { fn: 'Access All Countries', admin: true, manager: false, member: false },
              ].map((row, idx) => (
                <tr key={idx}>
                  <td style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.875rem' }}>{row.fn}</td>
                  <td style={{ textAlign: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>{row.admin ? '✅' : '❌'}</td>
                  <td style={{ textAlign: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>{row.manager ? '✅' : '❌'}</td>
                  <td style={{ textAlign: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>{row.member ? '✅' : '❌'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
