import { Link } from 'react-router-dom';
import { MapPin, CheckCircle } from 'lucide-react';
import StarRating from './StarRating';

export default function EntrepreneurCard({ entrepreneur }) {
  const { _id, businessName, location, skills = [], rating, totalReviews, priceRange, bannerImage, isAvailable, category } = entrepreneur;
  const user = entrepreneur.userId || {};

  const avatar = user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${businessName}`;
  const banner = bannerImage || `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop`;

  return (
    <Link to={`/entrepreneurs/${_id}`} style={{ textDecoration: 'none' }}>
      <div className="entrepreneur-card">
        <div className="entrepreneur-card-banner">
          <img src={banner} alt={businessName} onError={e => { e.target.style.display = 'none'; }} />
          {category && (
            <span style={{
              position: 'absolute', top: '0.75rem', right: '0.75rem',
              background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
              color: 'white', padding: '0.2rem 0.65rem',
              borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600,
            }}>
              {category.icon} {category.name}
            </span>
          )}
          <div className="entrepreneur-card-avatar">
            <img src={avatar} alt={user.name} onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${businessName}`; }} />
          </div>
        </div>

        <div className="entrepreneur-card-body">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <h3 className="entrepreneur-card-name">{businessName}</h3>
            {isAvailable && (
              <span className="badge badge-success" style={{ fontSize: '0.7rem', flexShrink: 0 }}>
                <CheckCircle size={10} /> Available
              </span>
            )}
          </div>

          <div className="entrepreneur-card-location">
            <MapPin size={12} /> {location || 'India'}
          </div>

          <div className="entrepreneur-card-skills">
            {skills.slice(0, 3).map((s, i) => (
              <span key={i} className="skill-tag">{s}</span>
            ))}
            {skills.length > 3 && <span className="skill-tag">+{skills.length - 3}</span>}
          </div>

          <div className="entrepreneur-card-footer">
            <StarRating rating={rating} count={totalReviews} />
            {priceRange?.min > 0 && (
              <span className="price-range">
                {"\u20B9"}{priceRange.min.toLocaleString()} – {"\u20B9"}{priceRange.max.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
