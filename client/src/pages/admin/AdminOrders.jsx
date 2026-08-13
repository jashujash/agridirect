import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const ORDER_STATUSES = ['placed', 'fulfilled', 'cancelled'];

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/orders');
      setOrders(data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load orders.';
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
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!term) return true;
      return (
        (o.consumer?.name || '').toLowerCase().includes(term) ||
        (o.consumer?.email || '').toLowerCase().includes(term) ||
        (o._id || '').toLowerCase().includes(term)
      );
    });
  }, [orders, q, statusFilter]);

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    setBusyId(order._id);
    try {
      await api.put(`/orders/${order._id}/status`, { status });
      toast(`Order marked ${status}.`, 'success');
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update order.', 'error');
    } finally {
      setBusyId('');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <p><Link to="/admin">&larr; Back to dashboard</Link></p>
      <div className="page-head">
        <h2>Orders</h2>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="filterbar">
        <input
          placeholder="Search by buyer, email or order id..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📦" title="No orders found">
          Try a different search or status filter.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Buyer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => {
                const busy = busyId === o._id;
                const itemsLabel = (o.items || [])
                  .map((it) => `${it.title} x${it.qty} (₹${it.price})`)
                  .join('\n');
                return (
                  <tr key={o._id}>
                    <td>#{o._id.slice(-6)}</td>
                    <td>{o.consumer?.name || '-'}</td>
                    <td title={itemsLabel} style={{ cursor: 'help' }}>
                      {o.items?.length || 0}
                    </td>
                    <td>₹{o.total}</td>
                    <td>
                      <select
                        className="btn-sm"
                        value={o.status}
                        disabled={busy}
                        onChange={(e) => changeStatus(o, e.target.value)}
                        style={{ width: 'auto' }}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '-'}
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
