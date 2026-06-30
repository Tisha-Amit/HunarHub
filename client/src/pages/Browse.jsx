import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getEntrepreneurs, getCategories } from '../api';
import EntrepreneurCard from '../components/EntrepreneurCard';

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    document.title = 'Browse Artisans – HunarHub';
    getCategories().then(r => setCategories(r.data.categories || [])).catch(console.error);
  }, []);

  useEffect(() => {
    fetchEntrepreneurs();
  }, [activeCategory, location]);

  const fetchEntrepreneurs = async (searchVal = search) => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory) params.category = activeCategory;
      if (location) params.location = location;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (searchVal) params.search = searchVal;
      const { data } = await getEntrepreneurs(params);
      setEntrepreneurs(data.entrepreneurs || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEntrepreneurs(search);
  };

  const clearFilters = () => {
    setSearch(''); setActiveCategory(''); setLocation(''); setMinPrice(''); setMaxPrice('');
    fetchEntrepreneurs('');
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', padding: '3rem 1.5rem' }}>
        <div className="container">
          <h1 style={{ color: 'white', marginBottom: '0.5rem' }}>Find Local Artisans</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem' }}>
            {total} verified entrepreneurs ready to serve you
          </p>
          <form className="hero-search" style={{ maxWidth: 600 }} onSubmit={handleSearch}>
            <Search size={18} color="var(--gray-400)" />
            <input
              type="text"
              placeholder="Search by name, skill, or service..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        {/* Category Filter Chips */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div className="filter-chips" style={{ alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-500)', marginRight: '0.25rem' }}>
              <SlidersHorizontal size={14} style={{ display: 'inline', marginRight: 4 }} />
              Filter:
            </span>
            <button
              className={`filter-chip ${!activeCategory ? 'active' : ''}`}
              onClick={() => setActiveCategory('')}
            >All</button>
            {categories.map(c => (
              <button
                key={c._id}
                className={`filter-chip ${activeCategory === c._id ? 'active' : ''}`}
                onClick={() => setActiveCategory(activeCategory === c._id ? '' : c._id)}
              >
                {c.icon} {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Location & Price Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 180px' }}>
            <label className="form-label">City / Location</label>
            <input
              className="form-control"
              style={{ borderRadius: 'var(--radius-full)' }}
              placeholder="e.g. Lahore, Karachi..."
              value={location}
              onChange={e => setLocation(e.target.value)}
              onBlur={() => fetchEntrepreneurs()}
            />
          </div>
          <div style={{ flex: '1 1 130px' }}>
            <label className="form-label">Min Price (&#8377;)</label>
            <input className="form-control" style={{ borderRadius: 'var(--radius-full)' }} type="number" placeholder="0" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 130px' }}>
            <label className="form-label">Max Price (&#8377;)</label>
            <input className="form-control" style={{ borderRadius: 'var(--radius-full)' }} type="number" placeholder="50000" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => fetchEntrepreneurs()}>Apply</button>
          {(search || activeCategory || location || minPrice || maxPrice) && (
            <button className="btn btn-ghost" onClick={clearFilters}>
              <X size={14} /> Clear
            </button>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : entrepreneurs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No artisans found</h3>
            <p>Try adjusting your filters or search term</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <>
            <p style={{ marginBottom: '1.25rem', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              Showing <strong>{entrepreneurs.length}</strong> of <strong>{total}</strong> artisans
            </p>
            <div className="grid grid-3 stagger-children">
              {entrepreneurs.map(e => <EntrepreneurCard key={e._id} entrepreneur={e} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
