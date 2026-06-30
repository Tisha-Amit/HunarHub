import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { _id, title, price, images = [], entrepreneurId } = product;
  const sellerName = entrepreneurId?.userId?.name || entrepreneurId?.businessName || 'Artisan';
  const img = images[0] || 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500';

  return (
    <div className="product-card">
      <Link to={`/products/${_id}`}>
        <div className="product-card-img">
          <img src={img} alt={title} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500'; }} />
        </div>
      </Link>
      <div className="product-card-body">
        <Link to={`/products/${_id}`}>
          <h4 className="product-card-title">{title}</h4>
        </Link>
        <p className="product-card-seller">by {sellerName}</p>
        <div className="product-card-footer">
          <span className="product-card-price">{"\u20B9"}{price?.toLocaleString()}</span>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => addToCart({ ...product, _id: _id || product.id })}
          >
            <ShoppingCart size={14} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
