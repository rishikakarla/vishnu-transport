import React, { useEffect, useState } from 'react';
import { Users, PlusCircle, Search, UserCheck, UserX, Edit3, X, Save } from 'lucide-react';
import { adminAPI, routeAPI, collegeAPI } from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ROLES = ['student', 'coordinator', 'accounts', 'incharge', 'superadmin'];

const ROLE_COLORS = {
  student: 'bg-blue-100 text-blue-700',
  coordinator: 'bg-violet-100 text-violet-700',
  accounts: 'bg-emerald-100 text-emerald-700',
  incharge: 'bg-orange-100 text-orange-700',
  superadmin: 'bg-red-100 text-red-700',
};

const defaultUser = { name: '', email: '', password: '', role: 'student', phone: '', assignedRoute: '', assignedCollege: '' };

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultUser);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchUsers = () => {
    adminAPI.getUsers({ search, role: filterRole })
      .then(({ data }) => setUsers(data.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    Promise.all([routeAPI.getAll(), collegeAPI.getAll()])
      .then(([r, c]) => { setRoutes(r.data.data || []); setColleges(c.data.data || []); });
  }, []);

  useEffect(() => { fetchUsers(); }, [search, filterRole]);

  const openCreate = () => { setForm(defaultUser); setEditId(null); setShowModal(true); };
  const openEdit = (u) => {
    setForm({
      name: u.name, email: u.email, password: '', role: u.role,
      phone: u.phone || '', assignedRoute: u.assignedRoute?._id || '',
      assignedCollege: u.assignedCollege?._id || '',
    });
    setEditId(u._id);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await adminAPI.updateUser(editId, payload);
        toast.success('User updated successfully');
      } else {
        await adminAPI.createUser(form);
        toast.success('User created successfully');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const { data } = await adminAPI.toggleStatus(id);
      toast.success(data.message);
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, isActive: data.isActive } : u));
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle">Create and manage all system users</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <PlusCircle className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..." className="form-input pl-10"
          />
        </div>
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="form-select w-full sm:w-44">
          <option value="">All Roles</option>
          {ROLES.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Users ({users.length})</h2>
        </div>
        <div className="table-wrapper rounded-none border-0">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><p className="font-semibold text-sm">{u.name}</p></td>
                  <td className="text-sm text-slate-600">{u.email}</td>
                  <td>
                    <span className={`badge ${ROLE_COLORS[u.role] || 'badge-info'} capitalize`}>{u.role}</span>
                  </td>
                  <td className="text-sm text-slate-500">{u.phone || '—'}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-approved' : 'badge-rejected'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg hover:bg-slate-100" title="Edit">
                        <Edit3 className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => handleToggle(u._id)}
                        className={`p-1.5 rounded-lg ${u.isActive ? 'hover:bg-red-100' : 'hover:bg-emerald-100'}`}
                        title={u.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {u.isActive ? <UserX className="w-4 h-4 text-red-500" /> : <UserCheck className="w-4 h-4 text-emerald-500" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">{editId ? 'Edit User' : 'Create User'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">{editId ? 'New Password (leave blank to keep)' : 'Password *'}</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="form-input" required={!editId} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="form-select" required>
                    {ROLES.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="form-input" maxLength={10} />
                </div>
              </div>
              {form.role === 'incharge' && (
                <div className="form-group">
                  <label className="form-label">Assigned Route</label>
                  <select value={form.assignedRoute} onChange={(e) => setForm({ ...form, assignedRoute: e.target.value })} className="form-select">
                    <option value="">-- Select Route --</option>
                    {routes.map((r) => <option key={r._id} value={r._id}>{r.routeName}</option>)}
                  </select>
                </div>
              )}
              {form.role === 'coordinator' && (
                <div className="form-group">
                  <label className="form-label">Assigned College</label>
                  <select value={form.assignedCollege} onChange={(e) => setForm({ ...form, assignedCollege: e.target.value })} className="form-select">
                    <option value="">-- Select College --</option>
                    {colleges.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
