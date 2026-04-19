import React from 'react';
import { User, ChevronDown } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];

const Step3PersonalInfo = ({ data, onChange, errors }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
          <User className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
          <p className="text-sm text-slate-500">Your personal and identification details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Full Name */}
        <div className="form-group md:col-span-2">
          <label className="form-label">Full Name (as per SSC/Aadhaar) <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            className={`form-input ${errors.fullName ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            placeholder="Enter your full name"
          />
          {errors.fullName && <p className="form-error">{errors.fullName}</p>}
        </div>

        {/* Registration Number */}
        <div className="form-group">
          <label className="form-label">Registration / Roll Number <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={data.registrationNumber}
            onChange={(e) => onChange('registrationNumber', e.target.value.toUpperCase())}
            className={`form-input font-mono ${errors.registrationNumber ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            placeholder="e.g., 21B01A0501"
          />
          {errors.registrationNumber && <p className="form-error">{errors.registrationNumber}</p>}
        </div>

        {/* Aadhaar Number */}
        <div className="form-group">
          <label className="form-label">Aadhaar Number</label>
          <input
            type="text"
            value={data.aadhaarNumber}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 12);
              onChange('aadhaarNumber', val);
            }}
            className="form-input font-mono"
            placeholder="12-digit Aadhaar number"
            maxLength={12}
          />
        </div>

        {/* Gender */}
        <div className="form-group">
          <label className="form-label">Gender <span className="text-red-500">*</span></label>
          <div className="flex gap-3">
            {GENDERS.map((g) => (
              <label
                key={g}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium ${
                  data.gender === g
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={data.gender === g}
                  onChange={() => onChange('gender', g)}
                  className="sr-only"
                />
                {g}
              </label>
            ))}
          </div>
          {errors.gender && <p className="form-error">{errors.gender}</p>}
        </div>

        {/* Blood Group */}
        <div className="form-group">
          <label className="form-label">Blood Group</label>
          <div className="flex flex-wrap gap-2">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => onChange('bloodGroup', bg)}
                className={`w-12 h-10 rounded-xl border-2 text-sm font-semibold transition-all ${
                  data.bloodGroup === bg
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-slate-200 text-slate-600 hover:border-red-300'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        {/* Date of Birth */}
        <div className="form-group">
          <label className="form-label">Date of Birth</label>
          <input
            type="date"
            value={data.dateOfBirth}
            onChange={(e) => onChange('dateOfBirth', e.target.value)}
            className="form-input"
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Email */}
        <div className="form-group">
          <label className="form-label">Student Email <span className="text-red-500">*</span></label>
          <input
            type="email"
            value={data.studentEmail}
            onChange={(e) => onChange('studentEmail', e.target.value)}
            className={`form-input ${errors.studentEmail ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            placeholder="your@email.com"
          />
          {errors.studentEmail && <p className="form-error">{errors.studentEmail}</p>}
        </div>

        {/* Address */}
        <div className="form-group md:col-span-2">
          <label className="form-label">Address <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={data['address.street'] || ''}
            onChange={(e) => onChange('address.street', e.target.value)}
            className={`form-input mb-2 ${errors['address.street'] ? 'border-red-400' : ''}`}
            placeholder="Street / Door No."
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={data['address.city'] || ''}
              onChange={(e) => onChange('address.city', e.target.value)}
              className="form-input"
              placeholder="City"
            />
            <input
              type="text"
              value={data['address.state'] || ''}
              onChange={(e) => onChange('address.state', e.target.value)}
              className="form-input"
              placeholder="State"
            />
            <input
              type="text"
              value={data['address.pincode'] || ''}
              onChange={(e) => onChange('address.pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="form-input font-mono"
              placeholder="Pincode"
              maxLength={6}
            />
          </div>
          {errors['address.street'] && <p className="form-error">{errors['address.street']}</p>}
        </div>
      </div>
    </div>
  );
};

export default Step3PersonalInfo;
