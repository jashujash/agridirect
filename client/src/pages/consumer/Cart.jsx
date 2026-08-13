import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function Cart() {
  const { items, setQty, remove, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container">
        <h1>Your cart</h1>
        <EmptyState icon="🛒" title="Your cart is empty">
          Browse fresh produce and add items. <Link to="/">Browse produce</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container">
      <p><Link to="/">&larr; Continue shopping</Link></p>
      <h1>Your cart</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i._id}>
                <td>{i.title}</td>
                <td>₹{i.price} / {i.unit}</td>
                <td>
                  <input
                    type="number"
                    min="1"
                    value={i.qty}
                    onChange={(e) => setQty(i._id, Math.max(1, Number(e.target.value) || 1))}
                    style={{ maxWidth: 90 }}
                  />
                </td>
                <td>₹{(i.price * i.qty).toFixed(2)}</td>
                <td>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(i._id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan="3"></td>
              <td className="price">₹{total.toFixed(2)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="row spread" style={{ marginTop: 20, alignItems: 'center' }}>
        <div className="stat">Total: ₹{total.toFixed(2)}</div>
        <button className="btn" onClick={() => navigate('/checkout')}>
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}
