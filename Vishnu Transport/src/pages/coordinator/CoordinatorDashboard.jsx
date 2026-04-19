import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, XCircle, TrendingUp, Eye, Filter, Search, Building2, Bus } from 'lucide-react';
import { applicationAPI, collegeAPI } from '../../api/axios';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const StatCard = ({ icon: Icon, label, value, color, subtext }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
      {subtext && <p className="text-xs text-slate-400 mt-0.5">{subtext}</p>}
    </div>
  </div>
);

const CoordinatorDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [verifying, setVerifying] = useState({});

  useEffect(() => {
    Promise.all([
      applicationAPI.getStats(),
      collegeAPI.getAll(),
    ]).then(([statsRes, collegesRes]) => {
      setStats(statsRes.data.data);
      setColleges(collegesRes.data.data || []);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    applicationAPI.getAll({ status: filterStatus, search, limit: 50 })
      .then(({ data }) => setApplications(data.data || []))
      .catch(() => {});
  }, [filterStatus, search]);

  const handleVerify = async (id, status, remarks = '') => {
    setVerifying((v) => ({ ...v, [id]: true }));
    try {
      await applicationAPI.coordinatorVerify(id, { status, remarks });
      toast.success(`Application ${status} successfully`);
      setApplications((prev) => prev.filter((a) => a._id !== id));
      // Refresh stats
      applicationAPI.getStats().then(({ data }) => setStats(data.data));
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

  if (loading) return <div className="flex items-center justify-center py-20"><LoadingSpinner text="Loading dashboard..." /></div>;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Coordinator Dashboard</h1>
        <p className="page-subtitle">Manage and verify student bus pass applications</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={FileText} label="Total" value={stats.applications.total} color="bg-primary-600" />
          <StatCard icon={Clock} label="Pending" value={stats.applications.pending} color="bg-amber-500" subtext="Needs action" />
          <StatCard icon={CheckCircle} label="Approved" value={stats.applications.seatAllotted} color="bg-emerald-500" />
          <StatCard icon={XCircle} label="Rejected" value={stats.applications.rejected} color="bg-red-500" />
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, reg. number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['pending', 'coordinator_approved', 'coordinator_rejected', 'seat_allotted'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s === filterStatus ? '' : s)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${
                  filterStatus === s
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'
                }`}
              >
                {s === 'pending' ? 'Pending' :
                 s === 'coordinator_approved' ? 'My Approvals' :
                 s === 'coordinator_rejected' ? 'Rejected' : 'Allotted'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Applications ({applications.length})</h2>
        </div>
        {applications.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No applications found</p>
          </div>
        ) : (
          <div className="table-wrapper rounded-none border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Student</th>
                  <th>College</th>
                  <th>Route</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded">
                        {app.applicationNumber}
                      </span>
                    </td>
                    <td>
                      <p className="font-semibold text-slate-800 text-sm">{app.fullName}</p>
                      <p className="text-xs text-slate-500">{app.registrationNumber}</p>
                    </td>
                    <td className="text-sm">{app.college?.name}</td>
                    <td>
                      <p className="text-sm font-medium text-slate-700">{app.route?.routeName}</p>
                      <p className="text-xs text-slate-400">{app.boardingPoint?.pointName}</p>
                    </td>
                    <td className="text-sm text-slate-500 whitespace-nowrap">
                      {new Date(app.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/applications/${app._id}`)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-slate-600" />
                        </button>
                        {app.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleVerify(app._id, 'approved')}
                              disabled={verifying[app._id]}
                              className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-200 transition-colors disabled:opacity-50"
                            >
                              {verifying[app._id] ? '...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleReject(app._id)}
                              disabled={verifying[app._id]}
                              className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-200 transition-colors disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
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

export default CoordinatorDashboard;
