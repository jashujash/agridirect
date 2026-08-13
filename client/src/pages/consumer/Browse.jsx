import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Other'];

export default function Browse() {
  const { add } = useCart();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = {};
    if (q) params.q = q;
    if (category) params.category = category;
    api
      .get('/products', { params })
      .then(({ data }) => {
        if (active) setProducts(data);
      })
      .catch((err) => {
        if (active) {
          const msg = err.response?.data?.message || 'Failed to load products';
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
  }, [q, category, toast]);

  const addToCart = (p) => {
    add(p, 1);
    toast('Added to cart', 'success');
  };

  return (
    <div className="container">
      <div className="hero">
        <h1>Farm-fresh, straight from the source</h1>
        <p>Buy directly from local farmers — no middlemen.</p>
      </div>

      <div className="filterbar">
        <input
          placeholder="Search produce..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      {loading && <Spinner />}

      {!loading && !error && products.length === 0 && (
        <EmptyState icon="🔎" title="No produce found">
          Try a different search or category.
        </EmptyState>
      )}

      {!loading && products.length > 0 && (
        <div className="grid">
          {products.map((p) => (
            <div className="product-card" key={p._id}>
              {p.image ? (
                <img className="product-img" src={p.image} alt={p.title} />
              ) : (
                <div className="product-noimg">🥬</div>
              )}
              <div className="product-body">
                <span className="chip">{p.category}</span>
                <h3 className="product-title">
                  <Link to={`/product/${p._id}`}>{p.title}</Link>
                </h3>
                <p className="muted">
                  {p.farmer?.name}
                  {p.farmer?.location ? ` · ${p.farmer.location}` : ''}
                </p>
                <span className="price">
                  ₹{p.price} <small>/ {p.unit}</small>
                </span>
                <p className="muted">In stock: {p.stock}</p>
                <button
                  className="btn btn-block"
                  disabled={p.stock <= 0}
                  onClick={() => addToCart(p)}
                >
                  {p.stock <= 0 ? 'Out of stock' : 'Add to cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
