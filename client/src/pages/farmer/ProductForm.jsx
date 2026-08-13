import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client.js';
import Spinner from '../../components/Spinner.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Other'];

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    category: 'Vegetables',
    price: '',
    unit: 'kg',
    stock: '',
    description: '',
  });
  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setForm({
          title: data.title || '',
          category: data.category || 'Vegetables',
          price: data.price ?? '',
          unit: data.unit || 'kg',
          stock: data.stock ?? '',
          description: data.description || '',
        });
        setCurrentImage(data.image || '');
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to load product.';
        setError(msg);
        toast(msg, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (image) data.append('image', image);

      if (isEdit) {
        await api.put(`/products/${id}`, data);
        toast('Product saved.');
      } else {
        await api.post('/products', data);
        toast('Product created.');
      }
      navigate('/farmer');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save product.';
      setError(msg);
      toast(msg, 'error');
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <p><Link to="/farmer">&larr; Back to dashboard</Link></p>
      <div className="card">
      <h2>{isEdit ? 'Edit Product' : 'Add Product'}</h2>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Title</label>
          <input name="title" value={form.title} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Price (₹)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="field">
          <label>Unit</label>
          <input name="unit" value={form.unit} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Stock</label>
          <input
            type="number"
            name="stock"
            value={form.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>

        <div className="field">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="field">
          <label>Image</label>
          {currentImage && (
            <img
              src={currentImage}
              alt={form.title}
              style={{
                display: 'block',
                width: 120,
                height: 90,
                objectFit: 'cover',
                borderRadius: 8,
                marginBottom: 8,
              }}
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0] || null)}
          />
        </div>

        <div className="row" style={{ marginTop: 4 }}>
          <button type="submit" className="btn" disabled={submitting} style={{ flex: 1 }}>
            {submitting ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" className="btn-outline" onClick={() => navigate('/farmer')} disabled={submitting}>
            Cancel
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
