import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Bus, User, Phone, CreditCard, MapPin, CheckCircle, XCircle, Clock } from 'lucide-react';
import { applicationAPI } from '../api/axios';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Section = ({ title, icon: Icon, color, children }) => (
  <div className="card">
    <div className="flex items-center gap-2 mb-4">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <h3 className="font-semibold text-slate-800">{title}</h3>
    </div>
    <div className="space-y-2">{children}</div>
  </div>
);

const Row = ({ label, value }) => (
  <div className="flex items-start justify-between py-1.5 border-b border-slate-100 last:border-0">
    <span className="text-sm text-slate-500 w-40 flex-shrink-0">{label}</span>
    <span className="text-sm font-semibold text-slate-800 text-right">{value || '—'}</span>
  </div>
);

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationAPI.getOne(id)
      .then(({ data }) => setApp(data.data))
      .catch(() => { toast.error('Failed to load application'); navigate(-1); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center py-20"><LoadingSpinner text="Loading application..." /></div>;
  if (!app) return null;

  const addressStr = [app.address?.street, app.address?.city, app.address?.state, app.address?.pincode].filter(Boolean).join(', ');

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-white border border-slate-200 transition-all">
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-slate-900">Application Details</h1>
            <StatusBadge status={app.status} />
          </div>
          <p className="text-sm text-slate-500 font-mono mt-0.5">{app.applicationNumber}</p>
        </div>
        {app.seatNumber && (
          <div className="text-center bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2">
            <p className="text-xs text-slate-500">Seat No.</p>
            <p className="font-bold text-emerald-700 text-lg">{app.seatNumber}</p>
          </div>
        )}
      </div>

      {/* Route & College */}
      <Section title="Route Information" icon={Bus} color="bg-primary-600">
        <Row label="Route" value={`${app.route?.routeName} (${app.route?.routeNumber})`} />
        <Row label="Boarding Point" value={app.boardingPoint?.pointName} />
        <Row label="College" value={app.college?.name} />
        <Row label="Fare" value={`₹${app.fare?.toLocaleString('en-IN')}`} />
        {app.seatAllottedAt && (
          <Row label="Allotted On" value={new Date(app.seatAllottedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
        )}
      </Section>

      {/* Personal */}
      <Section title="Personal Information" icon={User} color="bg-emerald-600">
        <Row label="Full Name" value={app.fullName} />
        <Row label="Reg. Number" value={app.registrationNumber} />
        <Row label="Gender" value={app.gender} />
        <Row label="Blood Group" value={app.bloodGroup} />
        <Row label="Branch" value={app.branch} />
        <Row label="Year" value={app.year} />
        <Row label="Address" value={addressStr} />
      </Section>

      {/* Contact */}
      <Section title="Contact Information" icon={Phone} color="bg-orange-600">
        <Row label="Parent Name" value={app.parentName} />
        <Row label="Parent Phone" value={app.parentPhone ? `+91 ${app.parentPhone}` : ''} />
        <Row label="Student Phone" value={app.studentPhone ? `+91 ${app.studentPhone}` : ''} />
        <Row label="Student Email" value={app.studentEmail} />
        {app.emergencyContact?.name && (
          <Row label="Emergency Contact" value={`${app.emergencyContact.name} (${app.emergencyContact.relation})`} />
        )}
      </Section>

      {/* Payment */}
      <Section title="Payment Information" icon={CreditCard} color="bg-teal-600">
        <Row label="Payment Mode" value={app.paymentMode} />
        <Row label="Transaction ID" value={app.transactionId} />
        <div className="flex items-start justify-between py-1.5">
          <span className="text-sm text-slate-500 w-40 flex-shrink-0">Receipt</span>
          {app.receiptUrl ? (
            <a
              href={app.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary-600 font-semibold underline"
            >
              View Receipt
            </a>
          ) : (
            <span className="text-sm text-slate-400">Not uploaded</span>
          )}
        </div>
      </Section>

      {/* Verification timeline */}
      <div className="card">
        <h3 className="font-semibold text-slate-800 mb-4">Verification Timeline</h3>
        <div className="space-y-4">
          {/* Coordinator */}
          <div className={`flex items-start gap-3 p-3 rounded-xl ${
            app.coordinatorVerification?.status === 'approved' ? 'bg-emerald-50 border border-emerald-200' :
            app.coordinatorVerification?.status === 'rejected' ? 'bg-red-50 border border-red-200' :
            'bg-slate-50 border border-slate-200'
          }`}>
            {app.coordinatorVerification?.status === 'approved' ? <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" /> :
             app.coordinatorVerification?.status === 'rejected' ? <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" /> :
             <Clock className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />}
            <div>
              <p className="font-semibold text-sm text-slate-800">Coordinator Review</p>
              {app.coordinatorVerification?.verifiedAt && (
                <p className="text-xs text-slate-500">{new Date(app.coordinatorVerification.verifiedAt).toLocaleDateString('en-IN')}</p>
              )}
              {app.coordinatorVerification?.remarks && (
                <p className="text-xs text-slate-600 mt-1">{app.coordinatorVerification.remarks}</p>
              )}
              {!app.coordinatorVerification?.status && <p className="text-xs text-slate-400">Awaiting coordinator review</p>}
            </div>
          </div>

          {/* Accounts */}
          <div className={`flex items-start gap-3 p-3 rounded-xl ${
            app.accountsVerification?.status === 'approved' ? 'bg-emerald-50 border border-emerald-200' :
            app.accountsVerification?.status === 'rejected' ? 'bg-red-50 border border-red-200' :
            'bg-slate-50 border border-slate-200'
          }`}>
            {app.accountsVerification?.status === 'approved' ? <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" /> :
             app.accountsVerification?.status === 'rejected' ? <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" /> :
             <Clock className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />}
            <div>
              <p className="font-semibold text-sm text-slate-800">Accounts / Payment Verification</p>
              {app.accountsVerification?.verifiedAt && (
                <p className="text-xs text-slate-500">{new Date(app.accountsVerification.verifiedAt).toLocaleDateString('en-IN')}</p>
              )}
              {app.accountsVerification?.remarks && (
                <p className="text-xs text-slate-600 mt-1">{app.accountsVerification.remarks}</p>
              )}
              {!app.accountsVerification?.status && <p className="text-xs text-slate-400">Awaiting payment verification</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;
