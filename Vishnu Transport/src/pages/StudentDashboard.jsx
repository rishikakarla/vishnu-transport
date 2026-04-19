import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, FileText, Clock, CheckCircle, XCircle, MapPin, IndianRupee, ChevronRight, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { applicationAPI } from '../api/axios';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationAPI.getMy()
      .then(({ data }) => setApplications(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const latestApp = applications[0];
  const hasActiveApp = latestApp && !['cancelled', 'accounts_rejected', 'coordinator_rejected'].includes(latestApp?.status);

  const getStatusMessage = (status) => {
    const messages = {
      pending: 'Your application is under review by the Bus Coordinator.',
      coordinator_approved: 'Coordinator approved! Pending payment verification by Accounts.',
      coordinator_rejected: 'Your application was rejected by the coordinator.',
      accounts_rejected: 'Payment verification failed. Please reapply with correct payment proof.',
      seat_allotted: 'Congratulations! Your seat has been allotted.',
    };
    return messages[status] || 'Application submitted.';
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="page-subtitle">Manage your bus pass application</p>
        </div>
        {!hasActiveApp && (
          <button
            onClick={() => navigate('/apply')}
            className="btn-primary"
          >
            <PlusCircle className="w-4 h-4" />
            Apply for Bus Pass
          </button>
        )}
      </div>

      {/* Application Status Card */}
      {loading ? (
        <div className="card flex items-center justify-center py-12">
          <LoadingSpinner text="Loading your application..." />
        </div>
      ) : latestApp ? (
        <div className={`card border-2 ${
          latestApp.status === 'seat_allotted' ? 'border-emerald-400 bg-gradient-to-br from-emerald-50 to-teal-50' :
          ['coordinator_rejected', 'accounts_rejected'].includes(latestApp.status) ? 'border-red-300 bg-red-50' :
          'border-primary-200 bg-gradient-to-br from-primary-50 to-blue-50'
        }`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-lg font-bold text-slate-900">Application Status</h2>
                <StatusBadge status={latestApp.status} />
              </div>
              <p className="text-sm text-slate-600 mb-4">{getStatusMessage(latestApp.status)}</p>

              {/* Progress timeline */}
              <div className="flex items-center gap-2 mt-4">
                {['Submitted', 'Coordinator Review', 'Payment Verified', 'Seat Allotted'].map((label, idx) => {
                  const isComplete = (
                    (idx === 0) ||
                    (idx === 1 && ['coordinator_approved', 'seat_allotted'].includes(latestApp.status)) ||
                    (idx === 2 && latestApp.status === 'seat_allotted') ||
                    (idx === 3 && latestApp.status === 'seat_allotted')
                  );
                  const isCurrent = (
                    (idx === 0 && latestApp.status === 'pending') ||
                    (idx === 1 && latestApp.status === 'coordinator_approved') ||
                    (idx === 2 && latestApp.status === 'accounts_approved')
                  );
                  return (
                    <React.Fragment key={label}>
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          isComplete ? 'bg-emerald-500 text-white' :
                          isCurrent ? 'bg-primary-500 text-white ring-4 ring-primary-200' :
                          'bg-slate-200 text-slate-500'
                        }`}>
                          {isComplete ? '✓' : idx + 1}
                        </div>
                        <span className="text-xs text-slate-500 mt-1 text-center w-20 leading-tight">{label}</span>
                      </div>
                      {idx < 3 && (
                        <div className={`h-0.5 flex-1 ${isComplete ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {latestApp.status === 'seat_allotted' && (
              <div className="text-center bg-white rounded-xl p-4 shadow-sm border border-emerald-200 flex-shrink-0">
                <Bus className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
                <p className="text-xs text-slate-500">Seat No.</p>
                <p className="text-xl font-bold text-emerald-700">{latestApp.seatNumber}</p>
              </div>
            )}
          </div>

          {/* Rejection reason */}
          {['coordinator_rejected', 'accounts_rejected'].includes(latestApp.status) && (
            <div className="mt-4 p-3 bg-red-100 rounded-xl border border-red-200">
              <p className="text-sm font-semibold text-red-700 mb-1">Rejection Reason:</p>
              <p className="text-sm text-red-600">
                {latestApp.coordinatorVerification?.remarks || latestApp.accountsVerification?.remarks || 'No reason specified.'}
              </p>
              <button onClick={() => navigate('/apply')} className="btn-danger mt-3 text-sm py-2">
                Reapply
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200/60">
            <div className="flex items-center gap-4 text-sm text-slate-600">
              <span className="font-mono bg-white/80 px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold">
                {latestApp.applicationNumber}
              </span>
              <span>{new Date(latestApp.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <button
              onClick={() => navigate(`/applications/${latestApp._id}`)}
              className="flex items-center gap-1 text-sm text-primary-600 font-semibold hover:text-primary-800"
            >
              View Details <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* No application */
        <div className="card text-center py-12">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bus className="w-10 h-10 text-primary-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Application Yet</h2>
          <p className="text-slate-500 mb-6 max-w-sm mx-auto text-sm">
            You haven't applied for a bus pass. Click below to start your application.
          </p>
          <button onClick={() => navigate('/apply')} className="btn-primary mx-auto">
            <PlusCircle className="w-4 h-4" />
            Apply for Bus Pass
          </button>
        </div>
      )}

      {/* Quick info cards */}
      {latestApp && latestApp.status === 'seat_allotted' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <Bus className="w-5 h-5 text-primary-600" />
              <span className="font-semibold text-slate-700 text-sm">Route</span>
            </div>
            <p className="font-bold text-slate-900">{latestApp.route?.routeName}</p>
            <p className="text-xs text-slate-500 mt-1">Bus: {latestApp.route?.busNumber}</p>
          </div>
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              <span className="font-semibold text-slate-700 text-sm">Boarding Point</span>
            </div>
            <p className="font-bold text-slate-900">{latestApp.boardingPoint?.pointName}</p>
            <p className="text-xs text-primary-600 mt-1 font-medium">{latestApp.boardingPoint?.pickupTime}</p>
          </div>
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <IndianRupee className="w-5 h-5 text-teal-600" />
              <span className="font-semibold text-slate-700 text-sm">Amount Paid</span>
            </div>
            <p className="font-bold text-slate-900 text-xl">₹{latestApp.fare?.toLocaleString('en-IN')}</p>
            <p className="text-xs text-emerald-600 mt-1 font-medium">Verified</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
