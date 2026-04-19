import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, CheckCircle, XCircle, Clock, Eye, IndianRupee, TrendingUp, Search } from 'lucide-react';
import { applicationAPI, paymentAPI } from '../../api/axios';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AccountsDashboard = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [verifying, setVerifying] = useState({});

  useEffect(() => {
    Promise.all([
      applicationAPI.getStats(),
      paymentAPI.getRevenue(),
    ]).then(([statsRes, revRes]) => {
      setStats(statsRes.data.data);
      setRevenue(revRes.data.data);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    applicationAPI.getAll({ status: 'coordinator_approved', search, limit: 50 })
      .then(({ data }) => setApplications(data.data || []))
      .catch(() => {});
  }, [search]);

  const handleVerify = async (id, status, remarks = '') => {
    setVerifying((v) => ({ ...v, [id]: true }));
    try {
      await applicationAPI.accountsVerify(id, { status, remarks });
      toast.success(status === 'approved' ? 'Payment verified! Seat allotted.' : 'Payment rejected.');
      setApplications((prev) => prev.filter((a) => a._id !== id));
      applicationAPI.getStats().then(({ data }) => setStats(data.data));
      paymentAPI.getRevenue().then(({ data }) => setRevenue(data.data));
    } catch (err) {
      toast.error(err.message || 'Failed to verify');
    } finally {
      setVerifying((v) => ({ ...v, [id]: false }));
    }
  };

  const handleReject = async (id) => {
    const remarks = window.prompt('Enter rejection reason:');
    if (remarks === null) return;
    if (!remarks.trim()) { toast.error('Please provide a rejection reason'); return; }
    await handleVerify(id, 'rejected', remarks);
  };

  if (loading) return <div className="flex items-center justify-center py-20"><LoadingSpinner text="Loading..." /></div>;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Accounts Dashboard</h1>
        <p className="page-subtitle">Verify payments and manage revenue</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-icon bg-amber-500"><Clock className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">{stats?.applications?.coordinatorApproved || 0}</p><p className="stat-label">Pending Verification</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-emerald-500"><CheckCircle className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">{stats?.applications?.seatAllotted || 0}</p><p className="stat-label">Seats Allotted</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-primary-600"><IndianRupee className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">₹{((revenue?.totalRevenue || 0) / 1000).toFixed(0)}K</p><p className="stat-label">Total Revenue</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-violet-500"><TrendingUp className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">{revenue?.revenueByRoute?.length || 0}</p><p className="stat-label">Active Routes</p></div>
        </div>
      </div>

      {/* Revenue by route */}
      {revenue?.revenueByRoute?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Revenue by Route</h2>
          <div className="space-y-3">
            {revenue.revenueByRoute.slice(0, 5).map((r) => (
              <div key={r._id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="font-semibold text-sm text-slate-800">{r.routeName || 'Unknown Route'}</p>
                  <p className="text-xs text-slate-500">{r.count} students</p>
                </div>
                <p className="font-bold text-emerald-700">₹{r.total?.toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending verification */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <h2 className="font-semibold text-slate-800 flex-1">Pending Payment Verification ({applications.length})</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10 !py-2 !text-xs w-48"
            />
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No pending verifications</p>
          </div>
        ) : (
          <div className="table-wrapper rounded-none border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Application #</th>
                  <th>Student</th>
                  <th>Route</th>
                  <th>Amount</th>
                  <th>Receipt</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold bg-slate-100 px-2 py-1 rounded">
                        {app.applicationNumber}
                      </span>
                    </td>
                    <td>
                      <p className="font-semibold text-sm">{app.fullName}</p>
                      <p className="text-xs text-slate-500">{app.studentPhone}</p>
                    </td>
                    <td className="text-sm">{app.route?.routeName}</td>
                    <td className="font-bold text-emerald-700">₹{app.fare?.toLocaleString('en-IN')}</td>
                    <td>
                      {app.receiptUrl ? (
                        <a
                          href={app.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary-600 underline font-medium"
                        >
                          View Receipt
                        </a>
                      ) : (
                        <span className="text-xs text-red-500">No receipt</span>
                      )}
                    </td>
                    <td className="text-sm text-slate-500 whitespace-nowrap">
                      {new Date(app.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/applications/${app._id}`)}
                          className="p-1.5 rounded-lg hover:bg-slate-100"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-slate-600" />
                        </button>
                        <button
                          onClick={() => handleVerify(app._id, 'approved')}
                          disabled={verifying[app._id]}
                          className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-200 disabled:opacity-50"
                        >
                          {verifying[app._id] ? '...' : 'Verify'}
                        </button>
                        <button
                          onClick={() => handleReject(app._id)}
                          disabled={verifying[app._id]}
                          className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-200 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountsDashboard;
