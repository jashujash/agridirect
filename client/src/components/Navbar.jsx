import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();
  const count = items.reduce((n, i) => n + i.qty, 0);

  const doLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand"><span className="leaf">🌿</span> AgriDirect</Link>
      <div className="nav-links">
        {(!user || user.role === 'consumer') && <Link to="/">Browse</Link>}
        {(!user || user.role === 'consumer') && <Link to="/cart" className="cart-pill">Cart · {count}</Link>}
        {user?.role === 'consumer' && <Link to="/orders">My Orders</Link>}
        {user?.role === 'farmer' && (
          <>
            <Link to="/farmer">My Farm</Link>
            <Link to="/farmer/orders">Orders</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/users">Users</Link>
            <Link to="/admin/products">Products</Link>
            <Link to="/admin/orders">Orders</Link>
          </>
        )}
        {user ? (
          <>
            <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
            <button className="btn-sm btn-outline" onClick={doLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="cart-pill">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
