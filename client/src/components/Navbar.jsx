import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, User, LogOut, Menu, X, Hammer } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'entrepreneur') return '/entrepreneur';
    return '/customer';
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <Hammer size={24} style={{ fill: 'url(#grad)' }} />
          HunarHub
        </Link>

        <div className="navbar-links" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <NavLink to="/browse" className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}>
            <span className="nav-text">Browse</span>
          </NavLink>
          <NavLink to="/marketplace" className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}>
            <span className="nav-text">Marketplace</span>
          </NavLink>

          {user ? (
            <>
              <NavLink to={getDashboardLink()} className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}>
                <User size={16} />
                <span className="nav-text">Dashboard</span>
              </NavLink>

              {user.role === 'customer' && (
                <button
                  onClick={() => navigate('/cart')}
                  className="navbar-link"
                  style={{ position: 'relative', background: 'none' }}
                >
                  <ShoppingCart size={18} />
                  {cartCount > 0 && (
                    <span style={{
                      position: 'absolute', top: '-4px', right: '-4px',
                      background: 'var(--primary)', color: 'white',
                      fontSize: '0.65rem', fontWeight: 700,
                      width: '18px', height: '18px', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>{cartCount}</span>
                  )}
                </button>
              )}

              <button onClick={handleLogout} className="navbar-link" style={{ background: 'none' }}>
                <LogOut size={16} />
                <span className="nav-text">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join Now</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
