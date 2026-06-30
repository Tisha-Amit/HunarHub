import { useState, useEffect } from 'react';
import { Link, NavLink, Routes, Route, useNavigate } from 'react-router-dom';
import { ShoppingBag, Wrench, Star, User, Home, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMyOrders, getMyServiceRequests, cancelServiceRequest } from '../../api';
import toast from 'react-hot-toast';

function CustomerHome() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  useEffect(() => {
    Promise.all([getMyOrders(), getMyServiceRequests()])
      .then(([o, s]) => { setOrders(o.data.orders || []); setServices(s.data.requests || []); });
  }, []);

  const statusColor = { pending: 'warning', confirmed: 'info', delivered: 'success', cancelled: 'error', processing: 'info' };
  return (
    <div>
      <h2 style={{ marginBottom: '0.5rem' }}>Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
      <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>Here's an overview of your activity</p>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card purple">
          <div className="stat-icon purple"><ShoppingBag size={22} /></div>
          <div className="stat-value">{orders.length}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon amber"><Wrench size={22} /></div>
          <div className="stat-value">{services.length}</div>
          <div className="stat-label">Service Requests</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><Star size={22} /></div>
          <div className="stat-value">{orders.filter(o => o.status === 'delivered').length}</div>
          <div className="stat-label">Completed Orders</div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem', marginTop: '2rem' }}>Recent Orders</h3>
      {orders.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <div className="empty-state-icon">📦</div>
          <p>No orders yet. <Link to="/marketplace" style={{ color: 'var(--primary)' }}>Shop now!</Link></p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {orders.slice(0, 5).map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 600, color: 'var(--gray-500)', fontSize: '0.8rem' }}>#{o._id.slice(-6).toUpperCase()}</td>
                  <td>{o.items?.length || 1} item(s)</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{"\u20B9"}{o.totalAmount?.toLocaleString()}</td>
                  <td><span className={`badge badge-${statusColor[o.status] || 'gray'}`}>{o.status}</span></td>
                  <td style={{ color: 'var(--gray-500)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getMyOrders().then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false));
  }, []);
  const sc = { pending: 'warning', confirmed: 'info', delivered: 'success', cancelled: 'error', processing: 'info' };
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>My Orders</h2>
      {orders.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📦</div><h3>No orders yet</h3><Link to="/marketplace" className="btn btn-primary" style={{ marginTop: '1rem' }}>Shop Now</Link></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {orders.map(o => (
            <div key={o._id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Order #{o._id.slice(-6).toUpperCase()}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>{new Date(o.createdAt).toLocaleDateString('en-PK', { weekday: 'short', month: 'long', day: 'numeric' })}</div>
                  </div>
                  <span className={`badge badge-${sc[o.status] || 'gray'}`} style={{ fontSize: '0.85rem' }}>{o.status}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {o.items?.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img src={item.image || 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=80'} alt={item.title} style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }} />
                      <span style={{ fontSize: '0.9rem' }}>{item.title} × {item.quantity}</span>
                      <span style={{ marginLeft: 'auto', color: 'var(--gray-500)' }}>?{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--gray-100)', paddingTop: '0.75rem' }}>
                  <span style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>🏠 {o.shippingAddress}</span>
                  <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{"\u20B9"}{o.totalAmount?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MyServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getMyServiceRequests().then(r => setRequests(r.data.requests || [])).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this request?')) return;
    try {
      await cancelServiceRequest(id);
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status: 'cancelled' } : r));
      toast.success('Request cancelled');
    } catch { toast.error('Failed to cancel'); }
  };

  const sc = { pending: 'warning', accepted: 'success', rejected: 'error', completed: 'info', cancelled: 'gray' };
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>My Service Requests</h2>
      {requests.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No service requests</h3><Link to="/browse" className="btn btn-primary" style={{ marginTop: '1rem' }}>Find Artisans</Link></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map(r => (
            <div key={r._id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.entrepreneurId?.businessName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                  </div>
                  <span className={`badge badge-${sc[r.status] || 'gray'}`}>{r.status}</span>
                </div>
                <p style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>{r.description}</p>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                  {r.budget > 0 && <span>💰 Budget: {"\u20B9"}{r.budget.toLocaleString()}</span>}
                  {r.scheduledDate && <span>📅 {new Date(r.scheduledDate).toLocaleDateString()}</span>}
                  {r.address && <span>📍 {r.address}</span>}
                </div>
                {r.status === 'pending' && (
                  <button className="btn btn-danger btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => handleCancel(r._id)}>Cancel Request</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const avatar = user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`;

  const links = [
    { to: '/customer', icon: Home, label: 'Overview', end: true },
    { to: '/customer/orders', icon: ShoppingBag, label: 'My Orders' },
    { to: '/customer/services', icon: Wrench, label: 'Service Requests' },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--gray-100)', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src={avatar} alt={user?.name} style={{ width: 44, height: 44, borderRadius: '50%' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-900)' }}>{user?.name}</div>
              <div className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Customer</div>
            </div>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Navigation</div>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <l.icon size={18} /> {l.label}
            </NavLink>
          ))}
        </div>

        <div className="sidebar-section" style={{ marginTop: '1rem', borderTop: '1px solid var(--gray-100)', paddingTop: '1rem' }}>
          <Link to="/marketplace" className="sidebar-link"><ShoppingBag size={18} /> Browse Products</Link>
          <Link to="/browse" className="sidebar-link"><User size={18} /> Find Artisans</Link>
          <button onClick={() => { logout(); navigate('/'); }} className="sidebar-link" style={{ width: '100%', background: 'none', color: 'var(--error)' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <Routes>
          <Route index element={<CustomerHome />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="services" element={<MyServiceRequests />} />
        </Routes>
      </main>
    </div>
  );
}
