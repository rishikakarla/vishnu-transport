import React, { useEffect, useState } from 'react';
import { Bus, PlusCircle, Edit3, X, Save, Search, Trash2, Users, IndianRupee } from 'lucide-react';
import { routeAPI, collegeAPI } from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const defaultForm = {
  routeName: '', routeNumber: '', college: '', totalSeats: '', fare: '',
  fareType: 'monthly', busNumber: '', driverName: '', driverPhone: '',
  startTime: '', endTime: '', description: '',
};

const ManageRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCollege, setFilterCollege] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([
      routeAPI.getAll({ collegeId: filterCollege }),
      collegeAPI.getAll(),
    ]).then(([r, c]) => {
      setRoutes(r.data.data || []);
      setColleges(c.data.data || []);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [filterCollege]);

  const filtered = routes.filter((r) =>
    r.routeName.toLowerCase().includes(search.toLowerCase()) ||
    r.routeNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => { setForm(defaultForm); setEditId(null); setShowModal(true); };
  const openEdit = (r) => {
    setForm({
      routeName: r.routeName, routeNumber: r.routeNumber, college: r.college?._id || '',
      totalSeats: r.totalSeats, fare: r.fare, fareType: r.fareType,
      busNumber: r.busNumber || '', driverName: r.driverName || '',
      driverPhone: r.driverPhone || '', startTime: r.startTime || '',
      endTime: r.endTime || '', description: r.description || '',
    });
    setEditId(r._id);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) { await routeAPI.update(editId, form); toast.success('Route updated'); }
      else { await routeAPI.create(form); toast.success('Route created'); }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Manage Routes</h1>
          <p className="page-subtitle">Configure bus routes, fares and seat capacity</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <PlusCircle className="w-4 h-4" /> Add Route
        </button>
      </div>

      <div className="card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search routes..." className="form-input pl-10" />
        </div>
        <select value={filterCollege} onChange={(e) => setFilterCollege(e.target.value)} className="form-select w-full sm:w-56">
          <option value="">All Colleges</option>
          {colleges.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((r) => (
          <div key={r._id} className="card card-hover">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Bus className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{r.routeName}</h3>
                  <p className="text-xs font-mono text-slate-500">#{r.routeNumber}</p>
                </div>
              </div>
              <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <Edit3 className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-violet-600 font-medium mb-3">{r.college?.name}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-blue-700">
                <Users className="w-4 h-4" />
                <span className="font-semibold">{r.availableSeats}/{r.totalSeats}</span>
                <span className="text-xs text-slate-400">seats</span>
              </div>
              <div className="flex items-center gap-1 text-emerald-700">
                <IndianRupee className="w-4 h-4" />
                <span className="font-bold">₹{r.fare?.toLocaleString('en-IN')}</span>
                <span className="text-xs text-slate-400">/{r.fareType}</span>
              </div>
            </div>
            {r.busNumber && <p className="text-xs text-slate-400 mt-2">Bus: {r.busNumber}</p>}
            {/* Occupancy bar */}
            <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${r.availableSeats <= 5 ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${((r.totalSeats - r.availableSeats) / r.totalSeats) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400">
            <Bus className="w-10 h-10 mx-auto mb-2" />
            <p>No routes found</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="font-bold text-slate-900">{editId ? 'Edit Route' : 'Add Route'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group col-span-2">
                  <label className="form-label">Route Name *</label>
                  <input type="text" value={form.routeName} onChange={(e) => setF('routeName', e.target.value)} className="form-input" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Route Number *</label>
                  <input type="text" value={form.routeNumber} onChange={(e) => setF('routeNumber', e.target.value.toUpperCase())} className="form-input font-mono" required />
                </div>
                <div className="form-group">
                  <label className="form-label">College *</label>
                  <select value={form.college} onChange={(e) => setF('college', e.target.value)} className="form-select" required>
                    <option value="">-- Select --</option>
                    {colleges.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Total Seats *</label>
                  <input type="number" value={form.totalSeats} onChange={(e) => setF('totalSeats', e.target.value)} className="form-input" min="1" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Fare (₹) *</label>
                  <input type="number" value={form.fare} onChange={(e) => setF('fare', e.target.value)} className="form-input" min="0" required />
                </div>
                <div className="form-group col-span-2">
                  <label className="form-label">Fare Type</label>
                  <select value={form.fareType} onChange={(e) => setF('fareType', e.target.value)} className="form-select">
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="semester">Semester</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Bus Number</label>
                  <input type="text" value={form.busNumber} onChange={(e) => setF('busNumber', e.target.value.toUpperCase())} className="form-input font-mono" />
                </div>
                <div className="form-group">
                  <label className="form-label">Driver Name</label>
                  <input type="text" value={form.driverName} onChange={(e) => setF('driverName', e.target.value)} className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input type="text" value={form.startTime} onChange={(e) => setF('startTime', e.target.value)} className="form-input" placeholder="07:30 AM" />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input type="text" value={form.endTime} onChange={(e) => setF('endTime', e.target.value)} className="form-input" placeholder="05:00 PM" />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save Route'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRoutes;
