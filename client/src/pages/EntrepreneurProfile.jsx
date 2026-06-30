import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Mail, CheckCircle, Calendar, Clock, X } from 'lucide-react';
import { getEntrepreneur, createServiceRequest, getProducts } from '../api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

export default function EntrepreneurProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [entrepreneur, setEntrepreneur] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqForm, setReqForm] = useState({ description: '', scheduledDate: '', budget: '', address: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [eRes, pRes] = await Promise.all([
        getEntrepreneur(id),
        getProducts({ limit: 4 }),
      ]);
      setEntrepreneur(eRes.data.entrepreneur);
      setReviews(eRes.data.reviews || []);
      document.title = `${eRes.data.entrepreneur?.businessName} – HunarHub`;

      // Filter products by this entrepreneur
      const allProds = pRes.data.products || [];
      setProducts(allProds.filter(p => p.entrepreneurId?._id === id || p.entrepreneurId === id));
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleServiceRequest = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'customer') { toast.error('Only customers can place service requests'); return; }
    setSubmitting(true);
    try {
      await createServiceRequest({ ...reqForm, entrepreneurId: entrepreneur._id });
      toast.success('Service request sent successfully!');
      setShowRequestModal(false);
      setReqForm({ description: '', scheduledDate: '', budget: '', address: '', notes: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!entrepreneur) return <div className="page-loader"><h3>Entrepreneur not found</h3></div>;

  const user_info = entrepreneur.userId || {};
  const avatar = user_info.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entrepreneur.businessName}`;
  const banner = entrepreneur.bannerImage || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200';

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      <div className="container" style={{ paddingTop: '2rem' }}>

        {/* Banner + Avatar */}
        <div className="profile-banner">
          <img src={banner} alt={entrepreneur.businessName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div className="profile-avatar">
            <img src={avatar} alt={user_info.name} />
          </div>
          {entrepreneur.isAvailable && (
            <span className="badge badge-success" style={{ position: 'absolute', top: '1rem', right: '1rem', fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
              <CheckCircle size={14} /> Available for Work
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
          {/* LEFT: Main Info */}
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{entrepreneur.businessName}</h1>
                {entrepreneur.category && (
                  <span className="badge badge-primary" style={{ fontSize: '0.85rem' }}>
                    {entrepreneur.category.icon} {entrepreneur.category.name}
                  </span>
                )}
              </div>
              <p style={{ color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                <MapPin size={14} /> {entrepreneur.location}
                {entrepreneur.experience && <><span style={{ margin: '0 0.5rem' }}>·</span><Clock size={14} /> {entrepreneur.experience} experience</>}
              </p>
              <StarRating rating={entrepreneur.rating} count={entrepreneur.totalReviews} size={18} />
            </div>

            {/* Bio */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-body">
                <h3 style={{ marginBottom: '0.75rem' }}>About</h3>
                <p style={{ lineHeight: 1.8 }}>{entrepreneur.bio}</p>
              </div>
            </div>

            {/* Skills */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-body">
                <h3 style={{ marginBottom: '1rem' }}>Skills & Expertise</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {entrepreneur.skills?.map((s, i) => (
                    <span key={i} className="skill-tag" style={{ fontSize: '0.875rem', padding: '0.4rem 1rem' }}>{s}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Products */}
            {products.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Products for Sale</h3>
                <div className="grid grid-2">
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div>
              <h3 style={{ marginBottom: '1rem' }}>Customer Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <div className="card"><div className="card-body"><p>No reviews yet. Be the first to leave one!</p></div></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {reviews.map(r => (
                    <div key={r._id} className="card">
                      <div className="card-body">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                          <img
                            src={r.reviewerId?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${r.reviewerId?.name}`}
                            alt={r.reviewerId?.name}
                            style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.reviewerId?.name}</div>
                            <StarRating rating={r.rating} size={13} />
                          </div>
                          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                            {new Date(r.createdAt).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        <p style={{ color: 'var(--gray-700)', lineHeight: 1.7 }}>{r.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Sidebar */}
          <div style={{ position: 'sticky', top: '90px' }}>
            {/* Contact Card */}
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div className="card-body">
                <h4 style={{ marginBottom: '1rem' }}>Contact Info</h4>
                {user_info.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', color: 'var(--gray-600)' }}>
                    <Phone size={16} color="var(--primary)" /> {user_info.phone}
                  </div>
                )}
                {user_info.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--gray-600)' }}>
                    <Mail size={16} color="var(--primary)" /> {user_info.email}
                  </div>
                )}

                {entrepreneur.priceRange?.min > 0 && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--primary-50)', borderRadius: 'var(--radius)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Price Range</div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>
                      {"\u20B9"}{entrepreneur.priceRange.min.toLocaleString()} – {entrepreneur.priceRange.max.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Book Service */}
            <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))' }}>
              <div className="card-body">
                <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>Book a Service</h4>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                  Send a service request directly to this artisan
                </p>
                <button
                  className="btn btn-block"
                  style={{ background: 'white', color: 'var(--primary)', fontWeight: 700 }}
                  onClick={() => {
                    if (!user) navigate('/login');
                    else setShowRequestModal(true);
                  }}
                >
                  <Calendar size={16} /> Request Service
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Service Request Modal */}
      {showRequestModal && (
        <div className="modal-overlay" onClick={() => setShowRequestModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Request Service from {entrepreneur.businessName}</h2>
              <button className="modal-close" onClick={() => setShowRequestModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleServiceRequest}>
              <div className="form-group">
                <label className="form-label">Describe Your Request *</label>
                <textarea
                  className="form-control"
                  placeholder="Tell the artisan what you need..."
                  required
                  value={reqForm.description}
                  onChange={e => setReqForm({ ...reqForm, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Preferred Date</label>
                  <input type="date" className="form-control" value={reqForm.scheduledDate} onChange={e => setReqForm({ ...reqForm, scheduledDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Budget (&#8377;)</label>
                  <input type="number" className="form-control" placeholder="e.g. 2000" value={reqForm.budget} onChange={e => setReqForm({ ...reqForm, budget: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Your Address</label>
                <input className="form-control" placeholder="Where should the service be provided?" value={reqForm.address} onChange={e => setReqForm({ ...reqForm, address: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Additional Notes</label>
                <textarea className="form-control" placeholder="Any specific requirements?" value={reqForm.notes} onChange={e => setReqForm({ ...reqForm, notes: e.target.value })} style={{ minHeight: 80 }} />
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
