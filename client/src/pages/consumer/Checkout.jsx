import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client.js';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function Checkout() {
  const { items, total, clear } = useCart();
  const navigate = useNavigate();
  const toast = useToast();
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items.length, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Please enter a delivery address');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/orders', {
        items: items.map((i) => ({ product: i._id, qty: i.qty })),
        address: address.trim(),
      });
      clear();
      toast('Order placed!', 'success');
      navigate('/orders');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to place order';
      setError(msg);
      toast(msg, 'error');
      setSubmitting(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="container">
      <p><Link to="/cart">&larr; Back to cart</Link></p>
      <h1>Checkout</h1>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Order summary</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i._id}>
                  <td>{i.title}</td>
                  <td>{i.qty}</td>
                  <td>₹{(i.price * i.qty).toFixed(2)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan="2"></td>
                <td className="price">₹{total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="stat" style={{ margin: '16px 0' }}>Total: ₹{total.toFixed(2)}</div>

        <form onSubmit={submit}>
          <div className="field">
            <label>
              Delivery address
              <textarea
                rows="4"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, city, postal code..."
              />
            </label>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="row" style={{ marginTop: 4 }}>
            <button className="btn" type="submit" disabled={submitting} style={{ flex: 1 }}>
              {submitting ? 'Placing order...' : 'Place order (Cash on Delivery)'}
            </button>
            <button className="btn-outline" type="button" onClick={() => navigate('/cart')} disabled={submitting}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
