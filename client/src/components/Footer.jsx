import { Link } from 'react-router-dom';
import { Hammer, MapPin, Phone, Mail, Globe, Share2, Send } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '3rem', marginBottom: '2rem' }}>
          <div>
            <div className="footer-logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Hammer size={24} color="#a78bfa" />
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>HunarHub</span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '1.25rem', color: 'rgba(255,255,255,0.6)' }}>
              Empowering local micro-entrepreneurs by connecting them with customers who value authentic craftsmanship and traditional skills.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {[Globe, Share2, Send].map((Icon, i) => (
                <a key={i} href="#" style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(255,255,255,0.7)', transition: 'var(--transition)'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <Link to="/browse">Browse Skills</Link>
            <Link to="/marketplace">Marketplace</Link>
            <Link to="/register">Become an Artisan</Link>
            <Link to="/register">Join as Customer</Link>
          </div>

          <div>
            <h4>Categories</h4>
            <Link to="/browse?category=cobbler">Cobbler</Link>
            <Link to="/browse?category=potter">Potter (Kumhar)</Link>
            <Link to="/browse?category=tailor">Tailor</Link>
            <Link to="/browse?category=artisan">Artisan</Link>
            <Link to="/browse?category=small-vendor">Small Vendor</Link>
          </div>

          <div>
            <h4>Contact</h4>
            <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={14} /> Lahore, Pakistan</a>
            <a href="mailto:hello@hunarhub.com" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mail size={14} /> hello@hunarhub.com</a>
            <a href="tel:+923001234567" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Phone size={14} /> +92-300-1234567</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} HunarHub. Made with ❤️ for local artisans of Pakistan.</p>
        </div>
      </div>
    </footer>
  );
}
