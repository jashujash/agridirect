import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const ROLE_OPTIONS = ['consumer', 'farmer'];

export default function ManageUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load users.';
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
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!term) return true;
      return (
        (u.name || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term)
      );
    });
  }, [users, q, roleFilter]);

  const changeRole = async (user, role) => {
    if (role === user.role) return;
    setBusyId(user._id);
    try {
      await api.put(`/admin/users/${user._id}/role`, { role });
      toast(`Role updated to ${role}.`, 'success');
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update role.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const toggleBlock = async (user) => {
    setBusyId(user._id);
    try {
      await api.put(`/admin/users/${user._id}/block`, { blocked: !user.blocked });
      toast(user.blocked ? 'User unblocked.' : 'User blocked.', 'success');
      await load();
    } catch (err) {
      toast(err.response?.data?.message || 'Action failed.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`Delete ${user.name || 'this user'}? This cannot be undone.`)) return;
    setBusyId(user._id);
    try {
      await api.delete(`/admin/users/${user._id}`);
      toast('User deleted.', 'success');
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
        <h2>Manage Users</h2>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="filterbar">
        <input
          placeholder="Search by name or email..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">All roles</option>
          <option value="farmer">Farmers</option>
          <option value="consumer">Consumers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="👥" title="No users found">
          Try a different search or role filter.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isAdmin = u.role === 'admin';
                const busy = busyId === u._id;
                return (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.location || '-'}</td>
                    <td>
                      <span className={`badge ${u.blocked ? 'blocked' : 'active'}`}>
                        {u.blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      {isAdmin ? (
                        <span className="muted">—</span>
                      ) : (
                        <div className="row">
                          <select
                            className="btn-sm"
                            value={u.role}
                            disabled={busy}
                            onChange={(e) => changeRole(u, e.target.value)}
                            style={{ width: 'auto' }}
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn-sm btn-outline"
                            onClick={() => toggleBlock(u)}
                            disabled={busy}
                          >
                            {u.blocked ? 'Unblock' : 'Block'}
                          </button>
                          <button
                            className="btn-sm btn-danger"
                            onClick={() => remove(u)}
                            disabled={busy}
                          >
                            Delete
                          </button>
                        </div>
                      )}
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
