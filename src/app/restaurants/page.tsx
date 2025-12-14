'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import RestaurantCard from '@/components/RestaurantCard';
import { Restaurant, Country } from '@/types';

export default function RestaurantsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [countryFilter, setCountryFilter] = useState<Country | 'ALL'>('ALL');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const url = countryFilter !== 'ALL' && user.role === 'ADMIN'
          ? `/api/restaurants?country=${countryFilter}`
          : '/api/restaurants';

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
          setRestaurants(data.data);
        } else {
          setError(data.error || 'Failed to fetch restaurants');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchRestaurants();
    }
  }, [user, countryFilter]);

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
              Restaurants 🍽️
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              {user.role === 'ADMIN' 
                ? 'Browse all restaurants across countries'
                : `Showing restaurants in ${user.country}`}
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
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid-cards">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '320px' }} />
            ))}
          </div>
        )}

        {/* Restaurants Grid */}
        {!loading && restaurants.length > 0 && (
          <div className="grid-cards">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && restaurants.length === 0 && !error && (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: 'var(--text-secondary)',
          }}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>🍽️</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              No restaurants found
            </h3>
            <p>Try adjusting your filters or check back later</p>
          </div>
        )}
      </main>
    </div>
  );
}
