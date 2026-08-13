import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function Orders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/orders/mine')
      .then(({ data }) => {
        if (active) {
          const sorted = [...data].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setOrders(sorted);
        }
      })
      .catch((err) => {
        if (active) {
          const msg = err.response?.data?.message || 'Failed to load orders';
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
  }, [toast]);

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <div className="container"><p className="error">{error}</p></div>;

  return (
    <div className="container">
      <p><Link to="/">&larr; Back to browse</Link></p>
      <h1>My orders</h1>

      {orders.length === 0 && (
        <EmptyState icon="📦" title="No orders yet">
          Your placed orders will appear here. <Link to="/">Browse produce</Link>
        </EmptyState>
      )}

      {orders.map((order) => (
        <div className="card" key={order._id} style={{ marginBottom: 16 }}>
          <div className="row spread" style={{ alignItems: 'center' }}>
            <strong>Order #{order._id.slice(-6)}</strong>
            <span className={`badge ${order.status}`}>{order.status}</span>
          </div>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            {new Date(order.createdAt).toLocaleDateString()}{' '}
            {new Date(order.createdAt).toLocaleTimeString()}
          </p>

          <div className="table-wrap" style={{ margin: '12px 0' }}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((it, idx) => (
                  <tr key={idx}>
                    <td>{it.title}</td>
                    <td>₹{it.price}</td>
                    <td>{it.qty}</td>
                    <td>₹{(it.price * it.qty).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="row spread" style={{ alignItems: 'center' }}>
            <span className="muted">Ship to: {order.address}</span>
            <span className="price">Total: ₹{order.total?.toFixed(2)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
