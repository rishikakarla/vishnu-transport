import React from 'react';
import { CheckCircle, Edit3, Bus, User, Phone, CreditCard, GraduationCap, MapPin } from 'lucide-react';

const ReviewRow = ({ label, value }) => (
  <div className="flex items-start justify-between py-2 border-b border-slate-100 last:border-b-0">
    <span className="text-sm text-slate-500 font-medium flex-shrink-0 w-40">{label}</span>
    <span className="text-sm text-slate-800 font-semibold text-right">{value || '—'}</span>
  </div>
);

const ReviewSection = ({ icon: Icon, title, color, onEdit, children }) => (
  <div className="card">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      <button type="button" onClick={onEdit} className="flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-800 font-medium">
        <Edit3 className="w-3.5 h-3.5" /> Edit
      </button>
    </div>
    {children}
  </div>
);

const Step6Review = ({ data, colleges, routes, boardingPoints, onGoToStep }) => {
  const college = colleges.find((c) => c._id === data.college);
  const route = routes.find((r) => r._id === data.route);
  const boardingPoint = boardingPoints.find((b) => b._id === data.boardingPoint);

  const addressParts = [data['address.street'], data['address.city'], data['address.state'], data['address.pincode']].filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
          <CheckCircle className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Review & Submit</h2>
          <p className="text-sm text-slate-500">Please verify all details before submitting</p>
        </div>
      </div>

      {/* Basic Details */}
      <ReviewSection icon={GraduationCap} title="Basic Details" color="bg-primary-600" onEdit={() => onGoToStep(1)}>
        <ReviewRow label="Registration Type" value={data.registrationType} />
        <ReviewRow label="College" value={college?.name} />
        <ReviewRow label="Branch" value={data.branch} />
        <ReviewRow label="Year" value={data.year} />
      </ReviewSection>

      {/* Route */}
      <ReviewSection icon={Bus} title="Route Selection" color="bg-violet-600" onEdit={() => onGoToStep(2)}>
        <ReviewRow label="Route" value={route ? `${route.routeName} (${route.routeNumber})` : ''} />
        <ReviewRow label="Boarding Point" value={boardingPoint?.pointName} />
        <ReviewRow label="Fare" value={route ? `₹${route.fare?.toLocaleString('en-IN')} / ${route.fareType}` : ''} />
        <ReviewRow label="Available Seats" value={route ? String(route.availableSeats) : ''} />
      </ReviewSection>

      {/* Personal Info */}
      <ReviewSection icon={User} title="Personal Information" color="bg-emerald-600" onEdit={() => onGoToStep(3)}>
        <ReviewRow label="Full Name" value={data.fullName} />
        <ReviewRow label="Reg. Number" value={data.registrationNumber} />
        <ReviewRow label="Gender" value={data.gender} />
        <ReviewRow label="Blood Group" value={data.bloodGroup} />
        <ReviewRow label="Email" value={data.studentEmail} />
        <ReviewRow label="Address" value={addressParts.join(', ')} />
      </ReviewSection>

      {/* Contact */}
      <ReviewSection icon={Phone} title="Contact Information" color="bg-orange-600" onEdit={() => onGoToStep(4)}>
        <ReviewRow label="Parent Name" value={data.parentName} />
        <ReviewRow label="Parent Phone" value={data.parentPhone ? `+91 ${data.parentPhone}` : ''} />
        <ReviewRow label="Student Phone" value={data.studentPhone ? `+91 ${data.studentPhone}` : ''} />
        {data['emergencyContact.name'] && (
          <ReviewRow label="Emergency Contact" value={`${data['emergencyContact.name']} (${data['emergencyContact.relation']})`} />
        )}
      </ReviewSection>

      {/* Payment */}
      <ReviewSection icon={CreditCard} title="Payment" color="bg-teal-600" onEdit={() => onGoToStep(5)}>
        <ReviewRow label="Amount" value={route ? `₹${route.fare?.toLocaleString('en-IN')}` : ''} />
        <ReviewRow label="Payment Mode" value={data.paymentMode} />
        {data.transactionId && <ReviewRow label="Transaction ID" value={data.transactionId} />}
        <div className="flex items-start justify-between py-2">
          <span className="text-sm text-slate-500 font-medium">Receipt</span>
          {data.receiptFile ? (
            <span className="text-sm text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle className="w-4 h-4" /> {data.receiptFile.name}
            </span>
          ) : (
            <span className="text-sm text-red-600 font-semibold">Not uploaded</span>
          )}
        </div>
      </ReviewSection>

      {/* Declaration */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white">
        <h3 className="font-bold mb-2 text-sm">Declaration</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          I hereby declare that all the information provided above is true and correct to the best of my knowledge.
          I understand that providing false information may result in rejection or cancellation of my bus pass.
          I agree to follow all the rules and regulations of the college bus service.
        </p>
        <div className="flex items-center gap-2 mt-4">
          <input type="checkbox" id="declaration" className="w-4 h-4 rounded accent-primary-500" defaultChecked />
          <label htmlFor="declaration" className="text-xs text-slate-300 cursor-pointer">
            I agree to the above declaration and terms of service.
          </label>
        </div>
      </div>
    </div>
  );
};

export default Step6Review;
