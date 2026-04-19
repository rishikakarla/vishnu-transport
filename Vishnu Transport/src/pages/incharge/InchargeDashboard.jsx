import React, { useEffect, useState } from 'react';
import { Users, Bus, MapPin, Search, Filter, CheckCircle, Clock } from 'lucide-react';
import { adminAPI } from '../../api/axios';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const InchargeDashboard = () => {
  const [data, setData] = useState({ students: [], route: null });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchStudents = (searchVal = '') => {
    adminAPI.getInchargeStudents({ search: searchVal })
      .then(({ data: res }) => setData({ students: res.data || [], route: res.route }))
      .catch(() => toast.error('Failed to load student data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStudents(); }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchStudents(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  const allotted = data.students.filter((s) => s.status === 'seat_allotted').length;
  const pending = data.students.filter((s) => s.status !== 'seat_allotted').length;

  if (loading) return <div className="flex items-center justify-center py-20"><LoadingSpinner text="Loading..." /></div>;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Bus Incharge Dashboard</h1>
        <p className="page-subtitle">Monitor your route's student list</p>
      </div>

      {/* Route info */}
      {data.route && (
        <div className="card bg-gradient-to-br from-primary-600 to-blue-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-75 mb-1">Assigned Route</p>
              <h2 className="text-2xl font-bold">{data.route.routeName}</h2>
              <p className="text-sm opacity-80 mt-1">Route #{data.route.routeNumber} • Bus: {data.route.busNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-75">Seat Occupancy</p>
              <p className="text-3xl font-bold mt-1">
                {data.route.totalSeats - (data.route.availableSeats || 0)}/{data.route.totalSeats}
              </p>
              <div className="w-32 h-2 bg-white/30 rounded-full mt-2">
                <div
                  className="h-full bg-white rounded-full"
                  style={{
                    width: `${((data.route.totalSeats - (data.route.availableSeats || 0)) / data.route.totalSeats) * 100}%`
                  }}
                />
              </div>
            </div>
          </div>
          {data.route.driverName && (
            <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-4 text-sm opacity-80">
              <span>Driver: {data.route.driverName}</span>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="stat-icon bg-primary-600"><Users className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">{data.students.length}</p><p className="stat-label">Total Students</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-emerald-500"><CheckCircle className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">{allotted}</p><p className="stat-label">Seat Allotted</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-amber-500"><Clock className="w-6 h-6 text-white" /></div>
          <div><p className="stat-value">{pending}</p><p className="stat-label">Pending</p></div>
        </div>
      </div>

      {/* Student list */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <h2 className="font-semibold text-slate-800 flex-1">Student List</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10 !py-2 !text-xs w-48"
            />
          </div>
        </div>
        {data.students.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No students found</p>
          </div>
        ) : (
          <div className="table-wrapper rounded-none border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Boarding Point</th>
                  <th>College</th>
                  <th>Branch / Year</th>
                  <th>Seat No.</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s, idx) => (
                  <tr key={s._id}>
                    <td className="text-slate-400 text-xs">{idx + 1}</td>
                    <td>
                      <p className="font-semibold text-sm">{s.fullName}</p>
                      <p className="text-xs text-slate-500 font-mono">{s.registrationNumber}</p>
                    </td>
                    <td>
                      <p className="text-sm font-medium">{s.boardingPoint?.pointName}</p>
                      {s.boardingPoint?.pickupTime && (
                        <p className="text-xs text-primary-600">{s.boardingPoint.pickupTime}</p>
                      )}
                    </td>
                    <td className="text-sm">{s.college?.name}</td>
                    <td>
                      <p className="text-sm">{s.branch}</p>
                      <p className="text-xs text-slate-500">{s.year}</p>
                    </td>
                    <td>
                      {s.seatNumber ? (
                        <span className="font-mono text-xs font-bold text-primary-700 bg-primary-100 px-2 py-1 rounded">
                          {s.seatNumber}
                        </span>
                      ) : '—'}
                    </td>
                    <td><StatusBadge status={s.status} /></td>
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

export default InchargeDashboard;
