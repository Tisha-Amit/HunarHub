import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag } from 'lucide-react';
import { getProducts, getCategories } from '../api';
import ProductCard from '../components/ProductCard';

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    document.title = 'Marketplace – HunarHub';
    getCategories().then(r => setCategories(r.data.categories || []));
    fetchProducts();
  }, []);

  const fetchProducts = async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await getProducts(params);
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts({ search, category: activeCategory });
  };

  const handleCategoryFilter = (catId) => {
    const newCat = activeCategory === catId ? '' : catId;
    setActiveCategory(newCat);
    fetchProducts({ category: newCat, search });
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #92400e, var(--accent-dark))', padding: '3rem 1.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <ShoppingBag size={28} color="white" />
            <h1 style={{ color: 'white' }}>Handmade Marketplace</h1>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem' }}>
            {total} authentic products crafted by local artisans
          </p>
          <form className="hero-search" style={{ maxWidth: 560 }} onSubmit={handleSearch}>
            <Search size={18} color="var(--gray-400)" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-accent">Search</button>
          </form>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        {/* Category Chips */}
        <div className="filter-chips" style={{ marginBottom: '2rem' }}>
          <button className={`filter-chip ${!activeCategory ? 'active' : ''}`} onClick={() => handleCategoryFilter('')}>All</button>
          {categories.map(c => (
            <button key={c._id} className={`filter-chip ${activeCategory === c._id ? 'active' : ''}`} onClick={() => handleCategoryFilter(c._id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <h3>No products found</h3>
            <p>Try a different category or search term</p>
          </div>
        ) : (
          <>
            <p style={{ marginBottom: '1.25rem', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              Showing <strong>{products.length}</strong> of <strong>{total}</strong> products
            </p>
            <div className="grid grid-4 stagger-children">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
