import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Star, Package, Tag, User, CheckCircle, Minus, Plus, MapPin } from 'lucide-react';
import { getProduct, getProducts } from '../api';
import { useCart } from '../context/CartContext';
import StarRating from '../components/StarRating';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    setQty(1);
    setAdded(false);
    getProduct(id)
      .then(({ data }) => {
        setProduct(data.product);
        document.title = `${data.product.title} – HunarHub`;
        // fetch related from same category
        return getProducts({ category: data.product.category?._id, limit: 4 });
      })
      .then(({ data }) => {
        setRelated((data.products || []).filter(p => p._id !== id));
      })
      .catch(() => navigate('/marketplace'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) {
      addToCart({ ...product, _id: product._id });
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="page-loader" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!product) return null;

  const seller = product.entrepreneurId;
  const sellerName = seller?.userId?.name || seller?.businessName || 'Artisan';
  const sellerAvatar = seller?.userId?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${sellerName}`;
  const images = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800'];

  return (
    <div style={{ background: 'var(--gray-50)', minHeight: '80vh', paddingBottom: '4rem' }}>
      {/* Breadcrumb */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--gray-100)', padding: '0.85rem 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--gray-500)' }}>
          <Link to="/" style={{ color: 'var(--gray-400)', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <Link to="/marketplace" style={{ color: 'var(--gray-400)', textDecoration: 'none' }}>Marketplace</Link>
          <span>/</span>
          <span style={{ color: 'var(--gray-800)', fontWeight: 500 }}>{product.title}</span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2.5rem' }}>
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        {/* Main product section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>

          {/* Image gallery */}
          <div>
            <div style={{
              background: 'white', borderRadius: 'var(--radius-lg)', overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)', aspectRatio: '1/1', position: 'relative'
            }}>
              <img
                src={images[activeImg]}
                alt={product.title}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800'; }}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.3s' }}
              />
              {product.stock === 0 && (
                <div style={{
                  position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <span style={{ color: 'white', fontWeight: 700, fontSize: '1.25rem', background: 'var(--error)', padding: '0.5rem 1.5rem', borderRadius: 'var(--radius)' }}>
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                {images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveImg(i)}
                    style={{
                      width: 72, height: 72, borderRadius: 'var(--radius)',
                      overflow: 'hidden', cursor: 'pointer',
                      border: `2px solid ${activeImg === i ? 'var(--primary)' : 'var(--gray-200)'}`,
                      transition: 'border-color 0.2s',
                    }}
                  >
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div>
            {/* Category tag */}
            {product.category && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                background: 'var(--primary-50)', color: 'var(--primary)',
                padding: '0.3rem 0.9rem', borderRadius: 'var(--radius-full)',
                fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem'
              }}>
                {product.category.icon} {product.category.name}
              </span>
            )}

            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gray-900)', lineHeight: 1.3, marginBottom: '0.75rem' }}>
              {product.title}
            </h1>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <StarRating rating={seller?.rating || 0} count={seller?.totalReviews || 0} />
              {product.stock > 0 && (
                <span style={{ fontSize: '0.85rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <CheckCircle size={14} /> In Stock ({product.stock} left)
                </span>
              )}
            </div>

            {/* Price */}
            <div style={{
              background: 'linear-gradient(135deg, var(--primary-50), #fef3c7)',
              borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
              marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem'
            }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                {"\u20B9"}{product.price?.toLocaleString()}
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>per unit · handcrafted</span>
            </div>

            {/* Description */}
            {product.description && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--gray-700)' }}>Description</h3>
                <p style={{ color: 'var(--gray-600)', lineHeight: 1.8, fontSize: '0.95rem' }}>
                  {product.description}
                </p>
              </div>
            )}

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {product.tags.map((tag, i) => (
                  <span key={i} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                    background: 'var(--gray-100)', color: 'var(--gray-600)',
                    padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem', fontWeight: 500
                  }}>
                    <Tag size={11} /> {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Qty + Add to Cart */}
            {product.stock > 0 && (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                {/* Qty selector */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0', border: '2px solid var(--gray-200)',
                  borderRadius: 'var(--radius)', overflow: 'hidden'
                }}>
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    style={{ padding: '0.6rem 0.9rem', background: 'var(--gray-50)', border: 'none', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 700 }}
                  ><Minus size={14} /></button>
                  <span style={{ padding: '0.6rem 1.1rem', fontWeight: 700, fontSize: '1rem', minWidth: 40, textAlign: 'center' }}>{qty}</span>
                  <button
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    style={{ padding: '0.6rem 0.9rem', background: 'var(--gray-50)', border: 'none', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 700 }}
                  ><Plus size={14} /></button>
                </div>

                <button
                  className={`btn btn-lg ${added ? 'btn-success' : 'btn-primary'}`}
                  onClick={handleAddToCart}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.3s' }}
                >
                  {added ? (
                    <><CheckCircle size={18} /> Added to Cart!</>
                  ) : (
                    <><ShoppingCart size={18} /> Add to Cart – {"\u20B9"}{(product.price * qty).toLocaleString()}</>
                  )}
                </button>
              </div>
            )}

            {/* Seller card */}
            <div style={{
              background: 'white', border: '1px solid var(--gray-100)',
              borderRadius: 'var(--radius-lg)', padding: '1.25rem',
            }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Sold by
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img src={sellerAvatar} alt={sellerName}
                  style={{ width: 48, height: 48, borderRadius: '50%', border: '2px solid var(--primary-100)' }}
                  onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${sellerName}`; }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--gray-900)' }}>{sellerName}</div>
                  {seller?.location && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.2rem' }}>
                      <MapPin size={11} /> {seller.location}
                    </div>
                  )}
                </div>
                {seller?._id && (
                  <Link to={`/entrepreneurs/${seller._id}`} className="btn btn-outline btn-sm">
                    View Profile
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <div className="section-heading" style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
              <span className="section-tag">More Like This</span>
              <h2 style={{ fontSize: '1.5rem' }}>Related Products</h2>
            </div>
            <div className="grid grid-4">
              {related.slice(0, 4).map(p => {
                const pImg = p.images?.[0] || 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500';
                const pSeller = p.entrepreneurId?.userId?.name || p.entrepreneurId?.businessName || 'Artisan';
                return (
                  <Link to={`/products/${p._id}`} key={p._id} style={{ textDecoration: 'none' }}>
                    <div className="product-card" style={{ cursor: 'pointer' }}>
                      <div className="product-card-img">
                        <img src={pImg} alt={p.title} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500'; }} />
                      </div>
                      <div className="product-card-body">
                        <h4 className="product-card-title">{p.title}</h4>
                        <p className="product-card-seller">by {pSeller}</p>
                        <div className="product-card-footer">
                          <span className="product-card-price">{"\u20B9"}{p.price?.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
