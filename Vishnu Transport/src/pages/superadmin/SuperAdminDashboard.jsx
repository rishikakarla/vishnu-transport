import React, { useEffect, useState } from 'react';
import { Users, Building2, Bus, FileText, IndianRupee, TrendingUp, BarChart3, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const StatCard = ({ icon: Icon, label, value, color, sub, onClick }) => (
  <div
    className={`stat-card card-hover ${onClick ? 'cursor-pointer' : ''}`}
    onClick={onClick}
  >
    <div className={`stat-icon ${color}`}><Icon className="w-6 h-6 text-white" /></div>
    <div>
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const SuperAdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getSystemStats()
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-20"><LoadingSpinner text="Loading system stats..." /></div>;

  const chartData = stats?.monthlyTrend?.map((t) => ({
    name: MONTHS[t._id.month - 1],
    Applications: t.count,
  })) || [];

  const revenueByCollege = stats?.revenueByCollege || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Super Admin Dashboard</h1>
          <p className="page-subtitle">System-wide overview and management</p>
        </div>
      </div>

      {/* Primary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={stats?.totalStudents || 0} color="bg-primary-600" onClick={() => navigate('/users')} />
        <StatCard icon={Building2} label="Colleges" value={stats?.totalColleges || 0} color="bg-violet-600" onClick={() => navigate('/colleges')} />
        <StatCard icon={Bus} label="Routes" value={stats?.totalRoutes || 0} color="bg-orange-500" onClick={() => navigate('/routes')} />
        <StatCard icon={FileText} label="Applications" value={stats?.totalApplications || 0} color="bg-teal-600" onClick={() => navigate('/applications')} />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="stat-icon bg-amber-500"><FileText className="w-6 h-6 text-white" /></div>
          <div>
            <p className="stat-value">{stats?.pendingApplications || 0}</p>
            <p className="stat-label">Pending Applications</p>
            <p className="text-xs text-amber-600 font-medium mt-0.5">Needs attention</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-emerald-500"><Bus className="w-6 h-6 text-white" /></div>
          <div>
            <p className="stat-value">{stats?.seatAllotted || 0}</p>
            <p className="stat-label">Seats Allotted</p>
            <p className="text-xs text-emerald-600 font-medium mt-0.5">Successfully processed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-indigo-600"><IndianRupee className="w-6 h-6 text-white" /></div>
          <div>
            <p className="stat-value">₹{((stats?.totalRevenue || 0) / 1000).toFixed(1)}K</p>
            <p className="stat-label">Total Revenue</p>
            <p className="text-xs text-indigo-600 font-medium mt-0.5">From verified payments</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly trend */}
        {chartData.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-600" />
              Application Trend (Last 6 Months)
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="Applications" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Revenue by college */}
        {revenueByCollege.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              Revenue by College
            </h2>
            <div className="space-y-3">
              {revenueByCollege.map((item, idx) => {
                const maxVal = Math.max(...revenueByCollege.map((i) => i.total));
                return (
                  <div key={idx}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700 truncate flex-1 mr-3">{item.collegeName || 'Unknown'}</span>
                      <span className="font-bold text-emerald-700 flex-shrink-0">₹{item.total?.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500"
                        style={{ width: `${(item.total / maxVal) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{item.count} students</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Add User', icon: Users, to: '/users', color: 'bg-primary-50 text-primary-700 border-primary-200' },
            { label: 'Add College', icon: Building2, to: '/colleges', color: 'bg-violet-50 text-violet-700 border-violet-200' },
            { label: 'Add Route', icon: Bus, to: '/routes', color: 'bg-orange-50 text-orange-700 border-orange-200' },
            { label: 'View All Applications', icon: FileText, to: '/applications', color: 'bg-teal-50 text-teal-700 border-teal-200' },
          ].map(({ label, icon: Icon, to, color }) => (
            <button
              key={to}
              onClick={() => navigate(to)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${color} hover:shadow-sm transition-all text-sm font-medium`}
            >
              <Icon className="w-6 h-6" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
