import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Hammer } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'entrepreneur') navigate('/entrepreneur');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (email, password) => {
    setForm({ email, password });
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Logged in as ${data.user.role}!`);
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'entrepreneur') navigate('/entrepreneur');
      else navigate('/');
    } catch { toast.error('Demo login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e1b4b, #312e81)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>
            <Hammer size={28} color="#a78bfa" /> HunarHub
          </Link>
          <p style={{ color: 'rgba(255,255,255,0.65)', marginTop: '0.5rem' }}>Sign in to your account</p>
        </div>

        <div className="card animate-slideUp" style={{ borderRadius: 'var(--radius-xl)', padding: '2.5rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input className="form-control" style={{ paddingLeft: '2.5rem' }} type="email" placeholder="you@example.com" required autoFocus value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input className="form-control" style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }} type={showPass ? 'text' : 'password'} placeholder="Your password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--gray-400)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginBottom: '1rem' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo Accounts */}
          <div style={{ borderTop: '1px solid var(--gray-100)', paddingTop: '1.25rem' }}>
            <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: '0.75rem' }}>Quick Demo Access</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              {[
                { label: '👤 Customer', email: 'ayesha@example.com', pass: 'password123' },
                { label: '🛠️ Artisan', email: 'ramzan@hunarhub.com', pass: 'password123' },
                { label: '👑 Admin', email: 'admin@hunarhub.com', pass: 'admin123' },
              ].map(d => (
                <button key={d.label} className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => demoLogin(d.email, d.pass)}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign Up Free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
