import React, { useEffect, useState } from 'react';
import { userApi } from '../../api/userApi';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import { IUser, IPagination } from '../../types';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [pagination, setPagination] = useState<IPagination>({ page: 1, limit: 10, total: 0, pages: 0 });
  const [editUser, setEditUser] = useState<IUser | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: '', isActive: true });

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await userApi.getUsers(params);
      setUsers(res.data.data);
      setPagination(res.data.pagination);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const openEdit = (user: IUser) => {
    setEditUser(user);
    setEditForm({ name: user.name, email: user.email, role: user.role, isActive: user.isActive });
  };

  const handleUpdate = async () => {
    if (!editUser) return;
    try {
      await userApi.updateUser(editUser._id, editForm);
      setEditUser(null);
      fetchUsers(pagination.page);
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this user?')) return;
    try {
      await userApi.deleteUser(id);
      fetchUsers(pagination.page);
    } catch {}
  };

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="sidebar-content">
        <div className="page-header animate-fade-in">
          <h1>User <span className="text-gradient">Management</span></h1>
          <p>Manage all platform users</p>
        </div>

        <div className="toolbar animate-fade-in">
          <form onSubmit={handleSearch} className="search-bar">
            <span className="search-bar-icon">🔍</span>
            <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </form>
          <div className="toolbar-actions">
            <select className="form-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ minWidth: '140px' }}>
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="instructor">Instructor</option>
              <option value="student">Student</option>
            </select>
          </div>
        </div>

        {loading ? <Loader /> : (
          <>
            <div className="table-container animate-fade-in">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <strong>{u.name}</strong><br />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'instructor' ? 'badge-warning' : 'badge-info'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(u._id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`pagination-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => fetchUsers(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}

        {/* Edit Modal */}
        <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="Edit User" footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleUpdate}>Save</button>
          </>
        }>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} />
              Active
            </label>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default AdminUsers;
