import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function FarmerDashboard() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products/mine');
      setProducts(data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load products.';
      setError(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast('Product deleted.');
      load();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete product.';
      setError(msg);
      toast(msg, 'error');
    }
  };

  if (loading) return <Spinner />;

  const approvedCount = products.filter((p) => p.status === 'approved').length;
  const pendingCount = products.filter((p) => p.status === 'pending').length;

  return (
    <div>
      <div className="page-head">
        <h1>My Farm</h1>
        <div className="row">
          <Link to="/farmer/orders" className="btn btn-outline">Incoming Orders</Link>
          <Link to="/farmer/product/new" className="btn">Add Product</Link>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat">{products.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Approved</div>
          <div className="stat">{approvedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat">{pendingCount}</div>
        </div>
      </div>

      <h2>My Products</h2>
      {products.length === 0 ? (
        <EmptyState icon="🥬" title="No products yet">
          Add your first product to start selling.
        </EmptyState>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <div className="product-card" key={p._id}>
              {p.image ? (
                <img className="product-img" src={p.image} alt={p.title} />
              ) : (
                <div className="product-noimg">🥬</div>
              )}
              <div className="product-body">
                <div className="product-title">{p.title}</div>
                <div className="price">
                  ₹{p.price} <small>/{p.unit}</small>
                </div>
                <div className="muted">Stock: {p.stock}</div>
                <span className={`badge ${p.status}`}>{p.status}</span>
                <div className="row" style={{ marginTop: 'auto' }}>
                  <Link
                    to={`/farmer/product/${p._id}/edit`}
                    className="btn-sm btn-outline"
                  >
                    Edit
                  </Link>
                  <button
                    className="btn-sm btn-danger"
                    onClick={() => deleteProduct(p._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
