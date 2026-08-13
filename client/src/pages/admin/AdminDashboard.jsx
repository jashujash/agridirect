import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';

function BarChart({ title, data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const rowH = 36;
  const barMaxW = 220;
  const labelW = 96;
  const barX = labelW + 10;
  const width = barX + barMaxW + 52;
  const height = data.length * rowH + 8;
  const aria = `${title}: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`;

  return (
    <svg
      role="img"
      aria-label={aria}
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ maxWidth: width, display: 'block' }}
    >
      {data.map((d, i) => {
        const y = i * rowH + 8;
        const w = d.value > 0 ? Math.max(6, (d.value / max) * barMaxW) : 0;
        return (
          <g key={d.label}>
            <text x={labelW} y={y + 16} textAnchor="end" fontSize="12" fill="#6b7768">
              {d.label}
            </text>
            <rect x={barX} y={y + 5} width={barMaxW} height="16" rx="5" fill="#eef1ea" />
            <rect x={barX} y={y + 5} width={w} height="16" rx="5" fill={d.color} />
            <text
              x={barX + Math.max(w, 6) + 8}
              y={y + 16}
              fontSize="12"
              fontWeight="700"
              fill="#1f2a22"
            >
              {d.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function AdminDashboard() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load stats.';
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

  if (loading) return <Spinner />;
  if (error) return <p className="error">{error}</p>;
  if (!stats) return null;

  const obs = stats.ordersByStatus || {};
  const pbs = stats.productsByStatus || {};

  const tiles = [
    { label: 'Users', value: stats.users, accent: false },
    { label: 'Farmers', value: stats.farmers, accent: false },
    { label: 'Consumers', value: stats.consumers, accent: false },
    { label: 'Products', value: stats.products, accent: false },
    { label: 'Orders', value: stats.orders, accent: false },
    { label: 'Total Sales', value: `₹${stats.sales ?? 0}`, accent: true },
  ];

  const ordersData = [
    { label: 'Placed', value: obs.placed || 0, color: '#2f8f4e' },
    { label: 'Fulfilled', value: obs.fulfilled || 0, color: '#1c4e9c' },
    { label: 'Cancelled', value: obs.cancelled || 0, color: '#b23636' },
  ];
  const productsData = [
    { label: 'Pending', value: pbs.pending || 0, color: '#8a6100' },
    { label: 'Approved', value: pbs.approved || 0, color: '#2f8f4e' },
    { label: 'Rejected', value: pbs.rejected || 0, color: '#b23636' },
  ];

  const recentOrders = stats.recentOrders || [];
  const lowStock = stats.lowStock || [];

  return (
    <div>
      <div className="page-head">
        <h2>Admin Dashboard</h2>
      </div>

      <div className="stat-grid">
        {tiles.map((t) => (
          <div className={`stat-card${t.accent ? ' accent' : ''}`} key={t.label}>
            <div className="stat-label">{t.label}</div>
            <div className="stat">{t.value}</div>
          </div>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div className="card">
          <h3>Orders by status</h3>
          <BarChart title="Orders by status" data={ordersData} />
        </div>
        <div className="card">
          <h3>Products by status</h3>
          <BarChart title="Products by status" data={productsData} />
        </div>
      </div>

      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', marginTop: 18 }}
      >
        <div className="card">
          <h3>Recent orders</h3>
          {recentOrders.length === 0 ? (
            <p className="muted">No recent orders.</p>
          ) : (
            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Buyer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td>#{o._id.slice(-6)}</td>
                      <td>{o.consumer?.name || '-'}</td>
                      <td>₹{o.total}</td>
                      <td>
                        <span className={`badge ${o.status}`}>{o.status}</span>
                      </td>
                      <td>
                        {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Low stock</h3>
          {lowStock.length === 0 ? (
            <p className="muted">Everything is well stocked.</p>
          ) : (
            <div className="row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, marginTop: 10 }}>
              {lowStock.map((p) => (
                <div key={p._id} className="row spread">
                  <span>{p.title}</span>
                  <span className="chip" style={{ background: '#fff3cd', color: '#8a6100' }}>
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
