import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import Terms from './pages/Terms.jsx';

import Browse from './pages/consumer/Browse.jsx';
import ProductDetail from './pages/consumer/ProductDetail.jsx';
import Cart from './pages/consumer/Cart.jsx';
import Checkout from './pages/consumer/Checkout.jsx';
import Orders from './pages/consumer/Orders.jsx';

import FarmerDashboard from './pages/farmer/FarmerDashboard.jsx';
import FarmerOrders from './pages/farmer/FarmerOrders.jsx';
import ProductForm from './pages/farmer/ProductForm.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ManageUsers from './pages/admin/ManageUsers.jsx';
import ManageProducts from './pages/admin/ManageProducts.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';

export default function App() {
  return (
    <>
      <div className="bg-watermark" aria-hidden="true">
        <span className="wm-leaf">🌿</span>
        <span className="wm-text">AgriDirect</span>
      </div>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terms" element={<Terms />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<ProtectedRoute roles={['consumer']}><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute roles={['consumer']}><Orders /></ProtectedRoute>} />

          <Route path="/farmer" element={<ProtectedRoute roles={['farmer']}><FarmerDashboard /></ProtectedRoute>} />
          <Route path="/farmer/orders" element={<ProtectedRoute roles={['farmer']}><FarmerOrders /></ProtectedRoute>} />
          <Route path="/farmer/product/new" element={<ProtectedRoute roles={['farmer']}><ProductForm /></ProtectedRoute>} />
          <Route path="/farmer/product/:id/edit" element={<ProtectedRoute roles={['farmer']}><ProductForm /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />
          <Route path="/admin/products" element={<ProtectedRoute roles={['admin']}><ManageProducts /></ProtectedRoute>} />
          <Route path="/admin/orders" element={<ProtectedRoute roles={['admin']}><AdminOrders /></ProtectedRoute>} />

          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
