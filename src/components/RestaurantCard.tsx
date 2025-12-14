'use client';

import Link from 'next/link';
import { Restaurant } from '@/types';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const countryClass = restaurant.country === 'INDIA' ? 'badge-india' : 'badge-america';

  return (
    <Link
      href={`/restaurants/${restaurant.id}`}
      style={{ textDecoration: 'none' }}
    >
      <div className="card animate-fade-in" style={{
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Restaurant Image */}
        <div style={{
          height: '180px',
          background: `linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '4rem',
          position: 'relative',
        }}>
          {/* Cuisine-based emoji */}
          <span>
            {restaurant.cuisine === 'North Indian' ? '🍛' :
             restaurant.cuisine === 'South Indian' ? '🥞' :
             restaurant.cuisine === 'Mughlai' ? '🍢' :
             restaurant.cuisine === 'Indian' ? '🍲' :
             restaurant.cuisine === 'American' ? '🍔' :
             restaurant.cuisine === 'Italian-American' ? '🍕' :
             restaurant.cuisine === 'BBQ' ? '🥩' : '🍽️'}
          </span>

          {/* Country badge */}
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
          }}>
            <span className={`badge ${countryClass}`}>
              {restaurant.country === 'INDIA' ? '🇮🇳' : '🇺🇸'} {restaurant.country}
            </span>
          </div>

          {/* Gradient overlay */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '60px',
            background: 'var(--gradient-dark)',
          }} />
        </div>

        {/* Restaurant Details */}
        <div style={{
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          flex: 1,
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}>
            <h3 style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}>
              {restaurant.name}
            </h3>
            <div className="star-rating">
              <span>⭐</span>
              <span style={{ fontWeight: 600 }}>{restaurant.rating}</span>
            </div>
          </div>

          <p style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            flex: 1,
          }}>
            {restaurant.description}
          </p>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-color)',
          }}>
            <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              {restaurant.cuisine}
            </span>
            <span style={{
              fontSize: '0.875rem',
              color: 'var(--accent-emerald)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}>
              🕐 {restaurant.deliveryTime}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
