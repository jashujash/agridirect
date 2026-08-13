import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function ManageProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/products');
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!term) return true;
      return (p.title || '').toLowerCase().includes(term);
    });
  }, [products, q, statusFilter]);

  const setStatus = async (product, status) => {
    setBusyId(product._id);
    try {
      await api.put(`/admin/products/${product._id}/status`, { status });
      toast(`Product ${status}.`, 'success');
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Action failed.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    setBusyId(product._id);
    try {
      await api.delete(`/admin/products/${product._id}`);
      toast('Product deleted.', 'success');
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Action failed.', 'error');
    } finally {
      setBusyId('');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <p><Link to="/admin">&larr; Back to dashboard</Link></p>
      <div className="page-head">
        <h2>Manage Products</h2>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="filterbar">
        <input
          placeholder="Search by title..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="🥬" title="No products found">
          Try a different search or status filter.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Farmer</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const busy = busyId === p._id;
                return (
                  <tr key={p._id}>
                    <td>
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          style={{
                            width: 44,
                            height: 44,
                            objectFit: 'cover',
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            background: 'var(--green-light)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.3rem',
                          }}
                        >
                          🥬
                        </div>
                      )}
                    </td>
                    <td>{p.title}</td>
                    <td>
                      <span className="chip">{p.category}</span>
                    </td>
                    <td>₹{p.price}</td>
                    <td>{p.stock}</td>
                    <td>{p.farmer?.name || '-'}</td>
                    <td>
                      <span className={`badge ${p.status}`}>{p.status}</span>
                    </td>
                    <td>
                      <div className="row">
                        <button
                          className="btn-sm"
                          onClick={() => setStatus(p, 'approved')}
                          disabled={busy || p.status === 'approved'}
                        >
                          Approve
                        </button>
                        <button
                          className="btn-sm btn-outline"
                          onClick={() => setStatus(p, 'rejected')}
                          disabled={busy || p.status === 'rejected'}
                        >
                          Reject
                        </button>
                        <button
                          className="btn-sm btn-danger"
                          onClick={() => remove(p)}
                          disabled={busy}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
