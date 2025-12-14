'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import MenuItemCard from '@/components/MenuItemCard';
import { Restaurant, MenuItem } from '@/types';

export default function RestaurantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { user, loading: authLoading } = useAuth();
  const { getItemCount } = useCart();
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const response = await fetch(`/api/restaurants/${resolvedParams.id}`);
        const data = await response.json();

        if (data.success) {
          setRestaurant(data.data.restaurant);
          setMenuItems(data.data.menuItems);
        } else {
          setError(data.error || 'Failed to fetch restaurant');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchRestaurant();
    }
  }, [user, resolvedParams.id]);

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

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];
  const filteredItems = selectedCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedCategory);

  const currencySymbol = restaurant?.country === 'INDIA' ? '₹' : '$';
  const cartCount = getItemCount();

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <main className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Back button */}
        <Link
          href="/restaurants"
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: '1.5rem', display: 'inline-flex' }}
        >
          ← Back to Restaurants
        </Link>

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
          <div>
            <div className="skeleton" style={{ height: '200px', marginBottom: '2rem' }} />
            <div className="grid-cards">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: '280px' }} />
              ))}
            </div>
          </div>
        )}

        {/* Restaurant Details */}
        {!loading && restaurant && (
          <>
            {/* Restaurant Header */}
            <div className="card" style={{
              padding: '2rem',
              marginBottom: '2rem',
              background: 'linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)',
            }}>
              <div style={{
                display: 'flex',
                gap: '2rem',
                alignItems: 'center',
                flexWrap: 'wrap',
              }}>
                {/* Restaurant Icon */}
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '1rem',
                  background: 'var(--bg-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '4rem',
                  flexShrink: 0,
                }}>
                  {restaurant.cuisine === 'North Indian' ? '🍛' :
                   restaurant.cuisine === 'South Indian' ? '🥞' :
                   restaurant.cuisine === 'Mughlai' ? '🍢' :
                   restaurant.cuisine === 'Indian' ? '🍲' :
                   restaurant.cuisine === 'American' ? '🍔' :
                   restaurant.cuisine === 'Italian-American' ? '🍕' :
                   restaurant.cuisine === 'BBQ' ? '🥩' : '🍽️'}
                </div>

                {/* Restaurant Info */}
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    marginBottom: '0.5rem',
                    flexWrap: 'wrap',
                  }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>
                      {restaurant.name}
                    </h1>
                    <span className={restaurant.country === 'INDIA' ? 'badge badge-india' : 'badge badge-america'}>
                      {restaurant.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} {restaurant.country}
                    </span>
                  </div>
                  
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    {restaurant.description}
                  </p>

                  <div style={{
                    display: 'flex',
                    gap: '1.5rem',
                    flexWrap: 'wrap',
                    fontSize: '0.875rem',
                  }}>
                    <span className="star-rating">
                      ⭐ {restaurant.rating}
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      🕐 {restaurant.deliveryTime}
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      📍 {restaurant.address}
                    </span>
                    <span style={{
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}>
                      {restaurant.cuisine}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Category Filter */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              marginBottom: '2rem',
              overflowX: 'auto',
              paddingBottom: '0.5rem',
            }}>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={selectedCategory === category ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Menu Items Grid */}
            <div className="grid-cards">
              {filteredItems.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  restaurantId={restaurant.id}
                  restaurantName={restaurant.name}
                  currencySymbol={currencySymbol}
                />
              ))}
            </div>

            {/* Empty State */}
            {filteredItems.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '3rem 2rem',
                color: 'var(--text-secondary)',
              }}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🍽️</span>
                <p>No items in this category</p>
              </div>
            )}

            {/* Floating Cart Button */}
            {cartCount > 0 && (
              <Link
                href="/cart"
                className="btn btn-primary btn-lg"
                style={{
                  position: 'fixed',
                  bottom: '2rem',
                  right: '2rem',
                  boxShadow: 'var(--shadow-glow)',
                  zIndex: 50,
                }}
              >
                🛒 View Cart ({cartCount} items)
              </Link>
            )}
          </>
        )}
      </main>
    </div>
  );
}
