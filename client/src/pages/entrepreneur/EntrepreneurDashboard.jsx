import { useState, useEffect } from 'react';
import { NavLink, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { Home, Package, Wrench, DollarSign, User, LogOut, Plus, X, Edit2, Trash2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getMyProfile, createOrUpdateProfile, toggleAvailability,
  getMyProducts, createProduct, updateProduct, deleteProduct,
  getIncomingRequests, updateServiceStatus,
  getEntrepreneurOrders, updateOrderStatus,
  getCategories,
} from '../../api';
import toast from 'react-hot-toast';

/* ── Overview ──────────────────────────────────────── */
function EntDashHome({ profile }) {
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    getIncomingRequests().then(r => setRequests(r.data.requests || []));
    getEntrepreneurOrders().then(r => setOrders(r.data.orders || []));
  }, []);

  const pending = requests.filter(r => r.status === 'pending').length;
  return (
    <div>
      <h2 style={{ marginBottom: '0.5rem' }}>Dashboard</h2>
      <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>Manage your business and track performance</p>
      <div className="stats-grid">
        <div className="stat-card purple"><div className="stat-icon purple"><DollarSign size={22} /></div><div className="stat-value">{"\u20B9"}{(profile?.totalEarnings || 0).toLocaleString()}</div><div className="stat-label">Total Earnings</div></div>
        <div className="stat-card amber"><div className="stat-icon amber"><Wrench size={22} /></div><div className="stat-value">{pending}</div><div className="stat-label">Pending Requests</div></div>
        <div className="stat-card green"><div className="stat-icon green"><CheckCircle size={22} /></div><div className="stat-value">{requests.filter(r => r.status === 'completed').length}</div><div className="stat-label">Completed Services</div></div>
        <div className="stat-card blue"><div className="stat-icon blue"><Package size={22} /></div><div className="stat-value">{orders.length}</div><div className="stat-label">Total Orders</div></div>
      </div>

      {!profile?.isApproved && (
        <div className="alert alert-warning" style={{ marginTop: '1rem' }}>
          <Clock size={18} /> Your account is pending admin approval. You'll be able to list products once approved.
        </div>
      )}
    </div>
  );
}

/* ── Profile ──────────────────────────────────────── */
function EntProfile() {
  const { user, fetchMe, setEntrepreneurProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ businessName: '', bio: '', skills: '', category: '', location: '', phone: '', experience: '', priceMin: '', priceMax: '' });
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    getMyProfile().then(r => {
      const p = r.data.profile;
      setProfile(p);
      if (p) setForm({ businessName: p.businessName || '', bio: p.bio || '', skills: (p.skills || []).join(', '), category: p.category?._id || p.category || '', location: p.location || '', phone: p.phone || '', experience: p.experience || '', priceMin: p.priceRange?.min || '', priceMax: p.priceRange?.max || '' });
    });
    getCategories().then(r => setCategories(r.data.categories || []));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await createOrUpdateProfile({
        businessName: form.businessName, bio: form.bio,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        category: form.category, location: form.location, phone: form.phone,
        experience: form.experience, priceRange: { min: Number(form.priceMin), max: Number(form.priceMax) },
      });
      setProfile(data.profile);
      setEntrepreneurProfile(data.profile);
      toast.success('Profile saved successfully!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleToggle = async () => {
    setToggling(true);
    try {
      const { data } = await toggleAvailability();
      setProfile(prev => ({ ...prev, isAvailable: data.isAvailable }));
      toast.success(data.isAvailable ? 'You are now available!' : 'You are now unavailable');
    } catch { toast.error('Failed to toggle'); }
    finally { setToggling(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>My Profile</h2>
        {profile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              {profile.isAvailable ? '🟢 Available' : '🔴 Unavailable'}
            </span>
            <div className={`toggle-switch ${profile.isAvailable ? 'on' : ''}`} onClick={!toggling ? handleToggle : undefined} style={{ opacity: toggling ? 0.5 : 1 }} />
          </div>
        )}
      </div>
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Business Name *</label>
                <input className="form-control" required value={form.businessName} onChange={e => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Ramzan Shoe Clinic" />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-control" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Tell customers about yourself and your expertise..." />
            </div>
            <div className="form-group">
              <label className="form-label">Skills (comma separated)</label>
              <input className="form-control" value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} placeholder="e.g. Leather Repair, Shoe Polish, Sole Replacement" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-control" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Lahore, Punjab" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="0300-0000000" />
              </div>
              <div className="form-group">
                <label className="form-label">Experience</label>
                <input className="form-control" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 10 years" />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Min Price (&#8377;)</label>
                <input className="form-control" type="number" value={form.priceMin} onChange={e => setForm({ ...form, priceMin: e.target.value })} placeholder="500" />
              </div>
              <div className="form-group">
                <label className="form-label">Max Price (&#8377;)</label>
                <input className="form-control" type="number" value={form.priceMax} onChange={e => setForm({ ...form, priceMax: e.target.value })} placeholder="15000" />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ── Products ──────────────────────────────────────── */
function EntProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', price: '', stock: '', category: '', tags: '', images: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyProducts().then(r => setProducts(r.data.products || []));
    getCategories().then(r => setCategories(r.data.categories || []));
  }, []);

  const openModal = (product = null) => {
    setEditing(product);
    setForm(product ? {
      title: product.title, description: product.description, price: product.price,
      stock: product.stock, category: product.category?._id || '', tags: (product.tags || []).join(', '),
      images: (product.images || []).join(', '),
    } : { title: '', description: '', price: '', stock: 10, category: '', tags: '', images: '' });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title, description: form.description,
        price: Number(form.price), stock: Number(form.stock),
        category: form.category,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        images: form.images.split(',').map(u => u.trim()).filter(Boolean),
      };
      if (editing) {
        const { data } = await updateProduct(editing._id, payload);
        setProducts(prev => prev.map(p => p._id === editing._id ? data.product : p));
        toast.success('Product updated!');
      } else {
        const { data } = await createProduct(payload);
        setProducts(prev => [data.product, ...prev]);
        toast.success('Product added!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save product'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>My Products ({products.length})</h2>
        <button className="btn btn-primary" onClick={() => openModal()}><Plus size={16} /> Add Product</button>
      </div>

      {products.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📦</div><h3>No products listed yet</h3><button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => openModal()}>Add Your First Product</button></div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Category</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=60'} style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }} />
                      <span style={{ fontWeight: 600 }}>{p.title}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{"\u20B9"}{p.price?.toLocaleString()}</td>
                  <td>{p.stock}</td>
                  <td>{p.category?.name || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openModal(p)}><Edit2 size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editing ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Title *</label><input className="form-control" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Handmade Clay Pot" /></div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your product..." /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group"><label className="form-label">Price (&#8377;) *</label><input className="form-control" type="number" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Stock</label><input className="form-control" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Select</option>{categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
              </div>
              <div className="form-group"><label className="form-label">Image URLs (comma separated)</label><input className="form-control" value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} placeholder="https://..." /></div>
              <div className="form-group"><label className="form-label">Tags (comma separated)</label><input className="form-control" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="handmade, clay, pottery" /></div>
              <button type="submit" className="btn btn-primary btn-block" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Service Requests ─────────────────────────────── */
function EntServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getIncomingRequests().then(r => setRequests(r.data.requests || [])).finally(() => setLoading(false)); }, []);

  const handleStatus = async (id, status) => {
    try {
      await updateServiceStatus(id, status);
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status } : r));
      toast.success(`Request ${status}!`);
    } catch { toast.error('Failed to update'); }
  };

  const sc = { pending: 'warning', accepted: 'success', rejected: 'error', completed: 'info', cancelled: 'gray' };
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Incoming Service Requests</h2>
      {requests.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No service requests yet</h3><p>Service requests from customers will appear here</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map(r => (
            <div key={r._id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src={r.customerId?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${r.customerId?.name}`} style={{ width: 40, height: 40, borderRadius: '50%' }} />
                    <div><div style={{ fontWeight: 700 }}>{r.customerId?.name}</div><div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>{r.customerId?.phone}</div></div>
                  </div>
                  <span className={`badge badge-${sc[r.status]}`}>{r.status}</span>
                </div>
                <p style={{ color: 'var(--gray-700)', marginBottom: '0.75rem' }}>{r.description}</p>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--gray-500)', marginBottom: r.status === 'pending' ? '1rem' : 0 }}>
                  {r.budget > 0 && <span>💰 {"\u20B9"}{r.budget.toLocaleString()}</span>}
                  {r.scheduledDate && <span>📅 {new Date(r.scheduledDate).toLocaleDateString()}</span>}
                  {r.address && <span>📍 {r.address}</span>}
                </div>
                {r.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-success btn-sm" onClick={() => handleStatus(r._id, 'accepted')}><CheckCircle size={14} /> Accept</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleStatus(r._id, 'rejected')}><XCircle size={14} /> Reject</button>
                  </div>
                )}
                {r.status === 'accepted' && (
                  <button className="btn btn-primary btn-sm" onClick={() => handleStatus(r._id, 'completed')}><CheckCircle size={14} /> Mark Completed</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Orders ─────────────────────────────────────── */
function EntOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getEntrepreneurOrders().then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false)); }, []);

  const handleStatus = async (id, status) => {
    try { await updateOrderStatus(id, status); setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o)); toast.success('Order updated!'); }
    catch { toast.error('Failed to update'); }
  };

  const sc = { pending: 'warning', confirmed: 'info', processing: 'info', delivered: 'success', cancelled: 'error' };
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>My Orders ({orders.length})</h2>
      {orders.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">📦</div><h3>No orders yet</h3></div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Customer</th><th>Items</th><th>Amount</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 600 }}>{o.customerId?.name}</td>
                  <td>{o.items?.length} item(s)</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{"\u20B9"}{o.totalAmount?.toLocaleString()}</td>
                  <td><span className={`badge badge-${sc[o.status] || 'gray'}`}>{o.status}</span></td>
                  <td style={{ color: 'var(--gray-500)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    {o.status === 'pending' && <button className="btn btn-primary btn-sm" onClick={() => handleStatus(o._id, 'confirmed')}>Confirm</button>}
                    {o.status === 'confirmed' && <button className="btn btn-success btn-sm" onClick={() => handleStatus(o._id, 'delivered')}>Mark Delivered</button>}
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

/* ── Main Dashboard Shell ─────────────────────────── */
export default function EntrepreneurDashboard() {
  const { user, entrepreneurProfile, logout } = useAuth();
  const navigate = useNavigate();
  const avatar = user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`;

  const links = [
    { to: '/entrepreneur', icon: Home, label: 'Overview', end: true },
    { to: '/entrepreneur/profile', icon: User, label: 'My Profile' },
    { to: '/entrepreneur/products', icon: Package, label: 'My Products' },
    { to: '/entrepreneur/requests', icon: Wrench, label: 'Service Requests' },
    { to: '/entrepreneur/orders', icon: DollarSign, label: 'Orders' },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--gray-100)', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src={avatar} alt={user?.name} style={{ width: 44, height: 44, borderRadius: '50%' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-900)' }}>{user?.name}</div>
              <div className="badge badge-primary" style={{ fontSize: '0.7rem' }}>🛠️ Artisan</div>
            </div>
          </div>
          {entrepreneurProfile && !entrepreneurProfile.isApproved && (
            <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: '#fef3c7', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: '#92400e' }}>
              ⏳ Pending Approval
            </div>
          )}
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Business</div>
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
          <Route index element={<EntDashHome profile={entrepreneurProfile} />} />
          <Route path="profile" element={<EntProfile />} />
          <Route path="products" element={<EntProducts />} />
          <Route path="requests" element={<EntServiceRequests />} />
          <Route path="orders" element={<EntOrders />} />
        </Routes>
      </main>
    </div>
  );
}
