import React from 'react';
import { Phone, Users } from 'lucide-react';

const Step4ContactInfo = ({ data, onChange, errors }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
          <Phone className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Contact Information</h2>
          <p className="text-sm text-slate-500">Your contact and emergency details</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Parent Section */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-slate-600" />
            <h3 className="font-semibold text-slate-700 text-sm">Parent / Guardian Details</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Parent / Guardian Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={data.parentName}
                onChange={(e) => onChange('parentName', e.target.value)}
                className={`form-input ${errors.parentName ? 'border-red-400 ring-1 ring-red-400' : ''}`}
                placeholder="Parent/Guardian name"
              />
              {errors.parentName && <p className="form-error">{errors.parentName}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Parent Phone Number <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-medium">+91</span>
                <input
                  type="tel"
                  value={data.parentPhone}
                  onChange={(e) => onChange('parentPhone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className={`form-input pl-12 font-mono ${errors.parentPhone ? 'border-red-400 ring-1 ring-red-400' : ''}`}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                />
              </div>
              {errors.parentPhone && <p className="form-error">{errors.parentPhone}</p>}
            </div>
          </div>
        </div>

        {/* Student Contact */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <Phone className="w-4 h-4 text-slate-600" />
            <h3 className="font-semibold text-slate-700 text-sm">Student Contact</h3>
          </div>
          <div className="form-group">
            <label className="form-label">Student Phone Number <span className="text-red-500">*</span></label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-medium">+91</span>
              <input
                type="tel"
                value={data.studentPhone}
                onChange={(e) => onChange('studentPhone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                className={`form-input pl-12 font-mono ${errors.studentPhone ? 'border-red-400 ring-1 ring-red-400' : ''}`}
                placeholder="Your 10-digit mobile number"
                maxLength={10}
              />
            </div>
            {errors.studentPhone && <p className="form-error">{errors.studentPhone}</p>}
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
          <div className="flex items-center gap-2 mb-4">
            <Phone className="w-4 h-4 text-red-600" />
            <h3 className="font-semibold text-red-700 text-sm">Emergency Contact</h3>
            <span className="text-xs text-red-500 bg-red-100 px-2 py-0.5 rounded-full">Optional</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="form-label">Contact Name</label>
              <input
                type="text"
                value={data['emergencyContact.name'] || ''}
                onChange={(e) => onChange('emergencyContact.name', e.target.value)}
                className="form-input"
                placeholder="Full name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-medium">+91</span>
                <input
                  type="tel"
                  value={data['emergencyContact.phone'] || ''}
                  onChange={(e) => onChange('emergencyContact.phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="form-input pl-12 font-mono"
                  placeholder="10-digit number"
                  maxLength={10}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Relation</label>
              <select
                value={data['emergencyContact.relation'] || ''}
                onChange={(e) => onChange('emergencyContact.relation', e.target.value)}
                className="form-select"
              >
                <option value="">-- Select --</option>
                <option>Father</option>
                <option>Mother</option>
                <option>Brother</option>
                <option>Sister</option>
                <option>Guardian</option>
                <option>Other</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step4ContactInfo;
