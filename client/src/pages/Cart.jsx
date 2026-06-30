import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { createOrder } from '../api';
import toast from 'react-hot-toast';

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showCheckout, setShowCheckout] = useState(false);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!address) { toast.error('Please enter a shipping address'); return; }
    setSubmitting(true);
    try {
      await createOrder({
        items: cart.map(i => ({ productId: i._id, quantity: i.qty })),
        shippingAddress: address,
        notes,
      });
      clearCart();
      setOrderSuccess(true);
      toast.success('Order placed successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess) return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1.5rem', padding: '2rem' }}>
      <div style={{ fontSize: '5rem' }}>🎉</div>
      <h2>Order Placed Successfully!</h2>
      <p style={{ color: 'var(--gray-500)', textAlign: 'center', maxWidth: 400 }}>
        Your order has been placed and payment confirmed. The artisan will confirm your order shortly.
      </p>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <Link to="/customer" className="btn btn-primary">View My Orders</Link>
        <Link to="/marketplace" className="btn btn-ghost">Continue Shopping</Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      <div className="container" style={{ paddingTop: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <ShoppingBag size={28} color="var(--primary)" />
          <h1>My Cart</h1>
          {cart.length > 0 && <span className="badge badge-primary">{cart.length} items</span>}
        </div>

        {cart.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Browse the marketplace and add some amazing handmade products!</p>
            <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              <ShoppingBag size={16} /> Shop Now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }}>
            {/* Cart Items */}
            <div>
              {cart.map(item => (
                <div key={item._id} className="card" style={{ marginBottom: '1rem' }}>
                  <div className="card-body" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <img
                      src={item.images?.[0] || 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=200'}
                      alt={item.title}
                      style={{ width: 80, height: 80, borderRadius: 'var(--radius)', objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>{item.title}</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.75rem' }}>{"\u20B9"}{item.price?.toLocaleString()} each</p>
                      <div className="cart-item-qty-ctrl">
                        <button className="qty-btn" onClick={() => updateQty(item._id, item.qty - 1)}><Minus size={12} /></button>
                        <span style={{ fontWeight: 600, minWidth: 24, textAlign: 'center' }}>{item.qty}</span>
                        <button className="qty-btn" onClick={() => updateQty(item._id, item.qty + 1)}><Plus size={12} /></button>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                        ?{(item.price * item.qty).toLocaleString()}
                      </div>
                      <button onClick={() => removeFromCart(item._id)} style={{ background: 'none', color: 'var(--error)', padding: '0.25rem' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div style={{ position: 'sticky', top: '90px' }}>
              <div className="card">
                <div className="card-body">
                  <h3 style={{ marginBottom: '1.25rem' }}>Order Summary</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--gray-500)' }}>Subtotal ({cart.length} items)</span>
                    <span>{"\u20B9"}{cartTotal.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--gray-500)' }}>Delivery</span>
                    <span style={{ color: 'var(--success)' }}>Free</span>
                  </div>
                  <div style={{ borderTop: '2px solid var(--gray-100)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.25rem' }}>
                    <span>Total</span>
                    <span style={{ color: 'var(--primary)' }}>{"\u20B9"}{cartTotal.toLocaleString()}</span>
                  </div>
                  <button
                    className="btn btn-primary btn-block btn-lg"
                    onClick={() => user ? setShowCheckout(true) : navigate('/login')}
                  >
                    Proceed to Checkout <ArrowRight size={16} />
                  </button>
                  <Link to="/marketplace" className="btn btn-ghost btn-block" style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="modal-overlay" onClick={() => setShowCheckout(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Complete Your Order</h2>
              <button className="modal-close" onClick={() => setShowCheckout(false)}><X size={16} /></button>
            </div>

            <div style={{ background: 'var(--primary-50)', borderRadius: 'var(--radius)', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>{"\u20B9"}{cartTotal.toLocaleString()}</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>{cart.length} item(s)</p>
            </div>

            <form onSubmit={handleOrder}>
              <div className="form-group">
                <label className="form-label">Shipping Address *</label>
                <textarea className="form-control" placeholder="Enter your full delivery address..." required value={address} onChange={e => setAddress(e.target.value)} style={{ minHeight: 80 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Order Notes (optional)</label>
                <textarea className="form-control" placeholder="Any special instructions?" value={notes} onChange={e => setNotes(e.target.value)} style={{ minHeight: 60 }} />
              </div>

              <div style={{ background: '#d1fae5', borderRadius: 'var(--radius)', padding: '0.75rem', marginBottom: '1.25rem', fontSize: '0.875rem', color: '#065f46', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                ✅ Mock Payment: Your order will be marked as paid automatically.
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? 'Placing Order...' : 'Place Order & Pay'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
