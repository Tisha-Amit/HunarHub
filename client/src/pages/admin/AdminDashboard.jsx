import { useState, useEffect } from 'react';
import { NavLink, Routes, Route, useNavigate } from 'react-router-dom';
import { Home, Users, ShoppingBag, CheckCircle, XCircle, LogOut, BarChart2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  adminGetAnalytics, adminGetEntrepreneurs, adminApproveEntrepreneur, adminGetOrders, adminGetUsers,
} from '../../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#6d28d9', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetAnalytics().then(r => setData(r.data.analytics)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!data) return null;

  const orderChartData = data.ordersByStatus.map(o => ({ name: o._id, value: o.count }));
  const serviceChartData = data.servicesByStatus.map(s => ({ name: s._id, value: s.count }));

  return (
    <div>
      <h2 style={{ marginBottom: '0.5rem' }}>Platform Analytics</h2>
      <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>Overview of HunarHub platform performance</p>

      <div className="stats-grid">
        <div className="stat-card purple"><div className="stat-icon purple"><Users size={22} /></div><div className="stat-value">{data.totalUsers}</div><div className="stat-label">Total Customers</div></div>
        <div className="stat-card amber"><div className="stat-icon amber"><CheckCircle size={22} /></div><div className="stat-value">{data.approvedEntrepreneurs}</div><div className="stat-label">Active Artisans</div></div>
        <div className="stat-card green"><div className="stat-icon green"><ShoppingBag size={22} /></div><div className="stat-value">{data.totalOrders}</div><div className="stat-label">Total Orders</div></div>
        <div className="stat-card blue"><div className="stat-icon blue"><BarChart2 size={22} /></div><div className="stat-value">{"\u20B9"}{(data.totalRevenue || 0).toLocaleString()}</div><div className="stat-label">Total Revenue</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '2rem' }}>
        <div className="card">
          <div className="card-body">
            <h4 style={{ marginBottom: '1.25rem' }}>Orders by Status</h4>
            {orderChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={orderChartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p>No order data yet</p>}
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h4 style={{ marginBottom: '1.25rem' }}>Service Requests by Status</h4>
            {serviceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={serviceChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                    {serviceChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p>No service data yet</p>}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-body">
          <h4 style={{ marginBottom: '1rem' }}>Additional Stats</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
            {[
              { label: 'Pending Approvals', value: data.pendingApprovals, color: 'var(--warning)' },
              { label: 'Total Products', value: data.totalProducts, color: 'var(--primary)' },
              { label: 'Service Requests', value: data.totalServiceRequests, color: 'var(--accent)' },
              { label: 'Reviews', value: data.totalReviews, color: 'var(--success)' },
            ].map((s, i) => (
              <div key={i} style={{ padding: '1.25rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function EntrepreneurApprovals() {
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetch = async (status = filter) => {
    setLoading(true);
    try {
      const { data } = await adminGetEntrepreneurs(status ? { status } : {});
      setEntrepreneurs(data.entrepreneurs || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleApprove = async (id, approved) => {
    try {
      await adminApproveEntrepreneur(id, approved);
      setEntrepreneurs(prev => prev.map(e => e._id === id ? { ...e, isApproved: approved } : e));
      toast.success(approved ? 'Entrepreneur approved!' : 'Entrepreneur disapproved');
    } catch { toast.error('Action failed'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Entrepreneur Management</h2>
        <div className="filter-chips">
          {[{ label: 'All', value: '' }, { label: 'Pending', value: 'pending' }, { label: 'Approved', value: 'approved' }].map(f => (
            <button key={f.value} className={`filter-chip ${filter === f.value ? 'active' : ''}`} onClick={() => { setFilter(f.value); fetch(f.value); }}>{f.label}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="page-loader"><div className="spinner" /></div> : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Artisan</th><th>Category</th><th>Location</th><th>Rating</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
            <tbody>
              {entrepreneurs.map(e => (
                <tr key={e._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img src={e.userId?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${e.userId?.name}`} style={{ width: 36, height: 36, borderRadius: '50%' }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{e.businessName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{e.userId?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{e.category?.icon} {e.category?.name || '—'}</td>
                  <td style={{ color: 'var(--gray-500)' }}>{e.location || '—'}</td>
                  <td>⭐ {e.rating?.toFixed(1) || '—'}</td>
                  <td><span className={`badge ${e.isApproved ? 'badge-success' : 'badge-warning'}`}>{e.isApproved ? 'Approved' : 'Pending'}</span></td>
                  <td style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{new Date(e.userId?.createdAt || e.createdAt).toLocaleDateString()}</td>
                  <td>
                    {e.isApproved ? (
                      <button className="btn btn-danger btn-sm" onClick={() => handleApprove(e._id, false)}><XCircle size={14} /> Revoke</button>
                    ) : (
                      <button className="btn btn-success btn-sm" onClick={() => handleApprove(e._id, true)}><CheckCircle size={14} /> Approve</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { adminGetOrders().then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false)); }, []);
  const sc = { pending: 'warning', confirmed: 'info', delivered: 'success', cancelled: 'error', processing: 'info' };
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>All Orders ({orders.length})</h2>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Order ID</th><th>Customer</th><th>Artisan</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id}>
                <td style={{ fontWeight: 600, color: 'var(--gray-500)', fontSize: '0.8rem' }}>#{o._id.slice(-6).toUpperCase()}</td>
                <td>{o.customerId?.name || '—'}</td>
                <td>{o.entrepreneurId?.businessName || '—'}</td>
                <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{"\u20B9"}{o.totalAmount?.toLocaleString()}</td>
                <td><span className={`badge ${o.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}`}>{o.paymentStatus}</span></td>
                <td><span className={`badge badge-${sc[o.status] || 'gray'}`}>{o.status}</span></td>
                <td style={{ color: 'var(--gray-500)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { adminGetUsers().then(r => setUsers(r.data.users || [])).finally(() => setLoading(false)); }, []);
  const roleBadge = { admin: 'error', entrepreneur: 'primary', customer: 'success' };
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>All Users ({users.length})</h2>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>User</th><th>Role</th><th>Phone</th><th>Location</th><th>Joined</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`} style={{ width: 36, height: 36, borderRadius: '50%' }} />
                    <div><div style={{ fontWeight: 600 }}>{u.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{u.email}</div></div>
                  </div>
                </td>
                <td><span className={`badge badge-${roleBadge[u.role] || 'gray'}`}>{u.role}</span></td>
                <td style={{ color: 'var(--gray-500)' }}>{u.phone || '—'}</td>
                <td style={{ color: 'var(--gray-500)' }}>{u.location || '—'}</td>
                <td style={{ color: 'var(--gray-500)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/admin', icon: Home, label: 'Analytics', end: true },
    { to: '/admin/entrepreneurs', icon: Users, label: 'Entrepreneurs' },
    { to: '/admin/orders', icon: ShoppingBag, label: 'All Orders' },
    { to: '/admin/users', icon: Users, label: 'All Users' },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--gray-100)', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=Admin`} alt="Admin" style={{ width: 44, height: 44, borderRadius: '50%' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-900)' }}>{user?.name}</div>
              <div className="badge badge-error" style={{ fontSize: '0.7rem' }}>👑 Admin</div>
            </div>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Admin Panel</div>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <l.icon size={18} /> {l.label}
            </NavLink>
          ))}
        </div>

        <div className="sidebar-section" style={{ marginTop: '1rem', borderTop: '1px solid var(--gray-100)', paddingTop: '1rem' }}>
          <button onClick={() => { logout(); navigate('/'); }} className="sidebar-link" style={{ width: '100%', background: 'none', color: 'var(--error)' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <Routes>
          <Route index element={<Analytics />} />
          <Route path="entrepreneurs" element={<EntrepreneurApprovals />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
        </Routes>
      </main>
    </div>
  );
}
