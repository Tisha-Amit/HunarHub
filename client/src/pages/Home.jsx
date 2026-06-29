import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ArrowRight, Star, Users, ShoppingBag, Award, Zap } from 'lucide-react';
import { getEntrepreneurs, getCategories, getProducts } from '../api';
import EntrepreneurCard from '../components/EntrepreneurCard';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'HunarHub – Digital Marketplace for Local Artisans';
    Promise.all([
      getCategories(),
      getEntrepreneurs({ limit: 6 }),
      getProducts({ limit: 8 }),
    ]).then(([c, e, p]) => {
      setCategories(c.data.categories || []);
      setFeatured(e.data.entrepreneurs || []);
      setProducts(p.data.products || []);
    }).catch(console.error);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/browse?search=${encodeURIComponent(search)}`);
  };

  const stats = [
    { number: '500+', label: 'Local Artisans', icon: Users },
    { number: '2,000+', label: 'Happy Customers', icon: Star },
    { number: '5,000+', label: 'Products Sold', icon: ShoppingBag },
    { number: '5', label: 'Skill Categories', icon: Award },
  ];

  const howItWorks = [
    { step: '01', title: 'Discover', desc: 'Browse local entrepreneurs by skill category or location.' },
    { step: '02', title: 'Connect', desc: 'View profiles, skills, portfolios, and pricing details.' },
    { step: '03', title: 'Order', desc: 'Place service requests or purchase handmade products.' },
    { step: '04', title: 'Support', desc: 'Enjoy the service and leave a review to help others.' },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        {/* Floating blobs */}
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.3), transparent)', top: '-100px', right: '10%', filter: 'blur(60px)' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.2), transparent)', bottom: '0', left: '5%', filter: 'blur(60px)' }} />

        <div className="container hero-content">
          <div className="animate-fadeIn">
            <div className="hero-tag">
              <Zap size={14} />
              Pakistan's #1 Local Artisan Platform
            </div>
            <h1>
              Discover <span>Skilled Artisans</span><br />
              Near You
            </h1>
            <p>
              Connect with cobblers, potters, tailors, artisans, and local vendors.
              Support local talent and get authentic handmade products delivered to your door.
            </p>

            <form className="hero-search" onSubmit={handleSearch}>
              <Search size={18} color="var(--gray-400)" style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search for tailors, cobblers, potters..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Search <ArrowRight size={16} />
              </button>
            </form>

            <div className="hero-stats">
              {stats.map((s, i) => (
                <div key={i} className="hero-stat">
                  <div className="hero-stat-number">{s.number}</div>
                  <div className="hero-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">Categories</span>
            <h2>Browse by Skill</h2>
            <p>Explore our diverse range of traditional and modern skill categories</p>
          </div>
          <div className="category-grid stagger-children">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="category-card"
                style={{ color: cat.color }}
                onClick={() => navigate(`/browse?category=${cat._id}`)}
              >
                <span className="category-icon">{cat.icon}</span>
                <div className="category-name" style={{ color: 'var(--gray-900)' }}>{cat.name}</div>
                <div className="category-count">Explore artisans →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED ENTREPRENEURS */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">Top Rated</span>
            <h2>Featured Artisans</h2>
            <p>Handpicked, verified entrepreneurs ready to serve you</p>
          </div>
          {featured.length > 0 ? (
            <div className="grid grid-3 stagger-children">
              {featured.map(e => <EntrepreneurCard key={e._id} entrepreneur={e} />)}
            </div>
          ) : (
            <div className="empty-state"><div className="spinner" /></div>
          )}
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/browse" className="btn btn-outline btn-lg">
              View All Artisans <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" style={{ background: 'linear-gradient(135deg, var(--primary-50), #fef3c7)' }}>
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">Simple Process</span>
            <h2>How HunarHub Works</h2>
            <p>Get connected with skilled artisans in just a few steps</p>
          </div>
          <div className="how-steps stagger-children">
            {howItWorks.map((s, i) => (
              <div key={i} className="how-step">
                <div className="how-step-number">{s.step}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS MARKETPLACE */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">Marketplace</span>
            <h2>Handmade Products</h2>
            <p>Shop authentic, locally crafted products directly from artisans</p>
          </div>
          {products.length > 0 ? (
            <div className="grid grid-4 stagger-children">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div className="empty-state"><div className="spinner" /></div>
          )}
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/marketplace" className="btn btn-accent btn-lg">
              Shop All Products <ShoppingBag size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section style={{
        background: 'linear-gradient(135deg, #1e1b4b, #4c1d95)',
        padding: '5rem 1.5rem',
        textAlign: 'center',
      }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Are You a Local Artisan?</h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', maxWidth: 500, margin: '0 auto 2rem', fontSize: '1.05rem' }}>
            Join thousands of micro-entrepreneurs already earning more by selling online through HunarHub.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register?role=entrepreneur" className="btn btn-accent btn-lg">
              Start Selling Today <ArrowRight size={18} />
            </Link>
            <Link to="/browse" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid rgba(255,255,255,0.3)' }}>
              Browse Platform
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
