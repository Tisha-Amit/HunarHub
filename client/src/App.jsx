import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Browse from './pages/Browse';
import Marketplace from './pages/Marketplace';
import EntrepreneurProfile from './pages/EntrepreneurProfile';
import Cart from './pages/Cart';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import EntrepreneurDashboard from './pages/entrepreneur/EntrepreneurDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProductDetail from './pages/ProductDetail';

function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function DashLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: { fontFamily: 'var(--font-sans)', fontSize: '0.9rem', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.15)' },
              success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
              error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
            }}
          />
          <Routes>
            {/* Public routes with full layout */}
            <Route path="/" element={<AppLayout><Home /></AppLayout>} />
            <Route path="/browse" element={<AppLayout><Browse /></AppLayout>} />
            <Route path="/marketplace" element={<AppLayout><Marketplace /></AppLayout>} />
            <Route path="/entrepreneurs/:id" element={<AppLayout><EntrepreneurProfile /></AppLayout>} />
            <Route path="/cart" element={<AppLayout><Cart /></AppLayout>} />
            <Route path="/products/:id" element={<AppLayout><ProductDetail /></AppLayout>} />

            {/* Auth – no footer */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Dashboards */}
            <Route path="/customer/*" element={
              <ProtectedRoute roles={['customer']}>
                <DashLayout><CustomerDashboard /></DashLayout>
              </ProtectedRoute>
            } />
            <Route path="/entrepreneur/*" element={
              <ProtectedRoute roles={['entrepreneur']}>
                <DashLayout><EntrepreneurDashboard /></DashLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/*" element={
              <ProtectedRoute roles={['admin']}>
                <DashLayout><AdminDashboard /></DashLayout>
              </ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={
              <AppLayout>
                <div className="page-loader" style={{ minHeight: '60vh' }}>
                  <div className="empty-state-icon" style={{ fontSize: '5rem' }}>🔍</div>
                  <h2>Page Not Found</h2>
                  <p>The page you're looking for doesn't exist.</p>
                  <a href="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Home</a>
                </div>
              </AppLayout>
            } />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
