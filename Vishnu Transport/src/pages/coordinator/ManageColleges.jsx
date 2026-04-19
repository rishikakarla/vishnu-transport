import React, { useEffect, useState } from 'react';
import { Building2, PlusCircle, Edit3, X, Save, Search, Upload } from 'lucide-react';
import { collegeAPI } from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const defaultForm = {
  name: '', code: '', address: '', phone: '', email: '',
  'bankDetails.bankName': '',
  'bankDetails.accountNumber': '',
  'bankDetails.ifscCode': '',
  'bankDetails.accountHolderName': '',
  'bankDetails.upiId': '',
};

const ManageColleges = () => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchColleges = () => {
    collegeAPI.getAll()
      .then(({ data }) => setColleges(data.data || []))
      .catch(() => toast.error('Failed to load colleges'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchColleges(); }, []);

  const filtered = colleges.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => { setForm(defaultForm); setEditId(null); setShowModal(true); };
  const openEdit = (c) => {
    setForm({
      name: c.name, code: c.code, address: c.address || '', phone: c.phone || '', email: c.email || '',
      'bankDetails.bankName': c.bankDetails?.bankName || '',
      'bankDetails.accountNumber': c.bankDetails?.accountNumber || '',
      'bankDetails.ifscCode': c.bankDetails?.ifscCode || '',
      'bankDetails.accountHolderName': c.bankDetails?.accountHolderName || '',
      'bankDetails.upiId': c.bankDetails?.upiId || '',
    });
    setEditId(c._id);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name, code: form.code, address: form.address, phone: form.phone, email: form.email,
        bankDetails: {
          bankName: form['bankDetails.bankName'],
          accountNumber: form['bankDetails.accountNumber'],
          ifscCode: form['bankDetails.ifscCode'],
          accountHolderName: form['bankDetails.accountHolderName'],
          upiId: form['bankDetails.upiId'],
        },
      };
      if (editId) { await collegeAPI.update(editId, payload); toast.success('College updated'); }
      else { await collegeAPI.create(payload); toast.success('College created'); }
      setShowModal(false);
      fetchColleges();
    } catch (err) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Manage Colleges</h1>
          <p className="page-subtitle">Add and manage college information and payment details</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <PlusCircle className="w-4 h-4" /> Add College
        </button>
      </div>

      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search colleges..." className="form-input pl-10" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c._id} className="card card-hover">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-violet-600" />
              </div>
              <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <Edit3 className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">{c.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">{c.code}</p>
            {c.address && <p className="text-xs text-slate-400 mt-2">{c.address}</p>}
            {c.bankDetails?.upiId && (
              <p className="text-xs text-primary-600 mt-2 font-medium">UPI: {c.bankDetails.upiId}</p>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400">
            <Building2 className="w-10 h-10 mx-auto mb-2" />
            <p>No colleges found</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="font-bold text-slate-900">{editId ? 'Edit College' : 'Add College'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group col-span-2">
                  <label className="form-label">College Name *</label>
                  <input type="text" value={form.name} onChange={(e) => setField('name', e.target.value)} className="form-input" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Code *</label>
                  <input type="text" value={form.code} onChange={(e) => setField('code', e.target.value.toUpperCase())} className="form-input font-mono" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} className="form-input" />
                </div>
                <div className="form-group col-span-2">
                  <label className="form-label">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className="form-input" />
                </div>
                <div className="form-group col-span-2">
                  <label className="form-label">Address</label>
                  <input type="text" value={form.address} onChange={(e) => setField('address', e.target.value)} className="form-input" />
                </div>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <h3 className="font-semibold text-slate-700 mb-3 text-sm">Bank / Payment Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'bankDetails.bankName', label: 'Bank Name', span: 2 },
                    { key: 'bankDetails.accountHolderName', label: 'Account Holder', span: 2 },
                    { key: 'bankDetails.accountNumber', label: 'Account Number', span: 2, mono: true },
                    { key: 'bankDetails.ifscCode', label: 'IFSC Code', span: 1, mono: true },
                    { key: 'bankDetails.upiId', label: 'UPI ID', span: 1 },
                  ].map(({ key, label, span, mono }) => (
                    <div key={key} className={`form-group ${span === 2 ? 'col-span-2' : ''}`}>
                      <label className="form-label">{label}</label>
                      <input
                        type="text" value={form[key]} onChange={(e) => setField(key, e.target.value)}
                        className={`form-input ${mono ? 'font-mono' : ''}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageColleges;
