import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client.js';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        if (active) setProduct(data);
      })
      .catch((err) => {
        if (active) {
          const msg = err.response?.data?.message || 'Failed to load product';
          setError(msg);
          toast(msg, 'error');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, toast]);

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!product) return null;

  const addToCart = () => {
    add(product, qty);
    toast('Added to cart', 'success');
  };

  return (
    <div className="container">
      <p><Link to="/">&larr; Back to browse</Link></p>
      <div className="card row" style={{ gap: 24, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 280px' }}>
          {product.image ? (
            <img className="product-img" src={product.image} alt={product.title} />
          ) : (
            <div className="product-noimg">🥬</div>
          )}
        </div>
        <div style={{ flex: '1 1 280px' }}>
          <span className="chip">{product.category}</span>
          <h1 style={{ margin: '10px 0' }}>{product.title}</h1>
          <div className="price" style={{ margin: '12px 0', fontSize: '1.5rem' }}>
            ₹{product.price} <small>/ {product.unit}</small>
          </div>
          <p>{product.description}</p>
          <p className="muted">
            Sold by {product.farmer?.name}
            {product.farmer?.location ? ` · ${product.farmer.location}` : ''}
          </p>
          <p className="muted">In stock: {product.stock}</p>

          <div className="field">
            <label>
              Quantity
              <input
                type="number"
                min="1"
                max={product.stock || undefined}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                style={{ maxWidth: 120 }}
              />
            </label>
          </div>
          <button
            className="btn"
            disabled={product.stock <= 0}
            onClick={addToCart}
          >
            {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
