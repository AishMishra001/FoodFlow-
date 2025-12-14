'use client';

import { MenuItem } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { canCreateOrder } from '@/lib/rbac';

interface MenuItemCardProps {
  item: MenuItem;
  restaurantId: string;
  restaurantName: string;
  currencySymbol?: string;
}

export default function MenuItemCard({ item, restaurantId, restaurantName, currencySymbol = '₹' }: MenuItemCardProps) {
  const { addItem, items, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();

  const cartItem = items.find(i => i.menuItem.id === item.id);
  const quantity = cartItem?.quantity || 0;

  const canAdd = user ? canCreateOrder(user.role) : false;

  const handleAddToCart = () => {
    if (!canAdd) return;
    addItem(item, restaurantId, restaurantName);
  };

  const handleIncrement = () => {
    updateQuantity(item.id, quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity <= 1) {
      removeItem(item.id);
    } else {
      updateQuantity(item.id, quantity - 1);
    }
  };

  return (
    <div
      className="card animate-fade-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        opacity: item.isAvailable ? 1 : 0.6,
      }}
    >
      {/* Item Image */}
      <div style={{
        height: '160px',
        background: `linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '3rem',
        position: 'relative',
      }}>
        {/* Food emoji based on category */}
        <span>
          {item.category === 'Burgers' ? '🍔' :
           item.category === 'Pizzas' ? '🍕' :
           item.category === 'Dosas' ? '🥞' :
           item.category === 'Main Course' ? '🍛' :
           item.category === 'Starters' ? '🥘' :
           item.category === 'Sides' ? '🍟' :
           item.category === 'Beverages' ? '☕' :
           item.category === 'Desserts' ? '🍰' :
           item.category === 'Breads' ? '🥖' :
           item.category === 'Rice' ? '🍚' :
           item.category === 'BBQ Plates' ? '🥩' :
           item.category === 'Sandwiches' ? '🥪' :
           item.category === 'Breakfast' ? '🍳' :
           item.category === 'Salads' ? '🥗' : '🍽️'}
        </span>

        {/* Veg/Non-veg indicator */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
        }}>
          <div className={item.isVeg ? 'veg-indicator' : 'non-veg-indicator'} />
        </div>

        {/* Unavailable overlay */}
        {!item.isAvailable && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}>
            Currently Unavailable
          </div>
        )}
      </div>

      {/* Item Details */}
      <div style={{
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        flex: 1,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
          <h3 style={{
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}>
            {item.name}
          </h3>
          <span style={{
            fontWeight: 700,
            color: 'var(--accent-emerald)',
            whiteSpace: 'nowrap',
          }}>
            {currencySymbol}{item.price.toFixed(2)}
          </span>
        </div>

        <p style={{
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          flex: 1,
        }}>
          {item.description}
        </p>

        <span style={{
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          {item.category}
        </span>

        {/* Add to Cart Button */}
        {item.isAvailable && canAdd && (
          <div style={{ marginTop: '0.5rem' }}>
            {quantity === 0 ? (
              <button
                onClick={handleAddToCart}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Add to Cart
              </button>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                background: 'var(--bg-tertiary)',
                borderRadius: '0.75rem',
                padding: '0.5rem',
              }}>
                <button
                  onClick={handleDecrement}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  –
                </button>
                <span style={{
                  fontWeight: 600,
                  fontSize: '1rem',
                  minWidth: '2rem',
                  textAlign: 'center',
                }}>
                  {quantity}
                </span>
                <button
                  onClick={handleIncrement}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  +
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
