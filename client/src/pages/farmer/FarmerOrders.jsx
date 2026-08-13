import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const ORDER_STATUSES = ['placed', 'fulfilled', 'cancelled'];

export default function FarmerOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/farmer');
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
  }, []);

  const changeStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast('Order status updated.');
      load();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update order.';
      setError(msg);
      toast(msg, 'error');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <p><Link to="/farmer">&larr; Back to My Farm</Link></p>
      <div className="page-head">
        <h1>Incoming Orders</h1>
      </div>

      {error && <p className="error">{error}</p>}

      {orders.length === 0 ? (
        <EmptyState icon="📦" title="No orders yet">
          Orders from buyers will appear here.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Items</th>
                <th>Total</th>
                <th>Address</th>
                <th>Status</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    {o.items.map((it, i) => (
                      <div key={i}>
                        {it.title} × {it.qty} (₹{it.price})
                      </div>
                    ))}
                  </td>
                  <td>₹{o.total}</td>
                  <td>{o.address}</td>
                  <td>
                    <span className={`badge ${o.status}`}>{o.status}</span>
                  </td>
                  <td>
                    <select
                      className="btn-sm"
                      value={o.status}
                      onChange={(e) => changeStatus(o._id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
