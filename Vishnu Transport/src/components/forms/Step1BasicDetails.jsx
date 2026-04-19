import React from 'react';
import { GraduationCap, ChevronDown } from 'lucide-react';

const BRANCHES = [
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Technology',
  'Chemical Engineering',
  'Biotechnology',
  'MBA',
  'MCA',
  'Other',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG', 'Faculty'];

const Step1BasicDetails = ({ data, onChange, errors, colleges, loadingColleges }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <GraduationCap className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Basic Details</h2>
          <p className="text-sm text-slate-500">Your registration and academic information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Registration Type */}
        <div className="form-group md:col-span-2">
          <label className="form-label">Registration Type <span className="text-red-500">*</span></label>
          <div className="flex gap-4">
            {['student', 'faculty'].map((type) => (
              <label
                key={type}
                className={`flex-1 flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  data.registrationType === type
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="registrationType"
                  value={type}
                  checked={data.registrationType === type}
                  onChange={(e) => onChange('registrationType', e.target.value)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  data.registrationType === type ? 'border-primary-600' : 'border-slate-300'
                }`}>
                  {data.registrationType === type && (
                    <div className="w-2 h-2 rounded-full bg-primary-600" />
                  )}
                </div>
                <span className={`font-medium capitalize text-sm ${
                  data.registrationType === type ? 'text-primary-700' : 'text-slate-600'
                }`}>{type}</span>
              </label>
            ))}
          </div>
        </div>

        {/* College */}
        <div className="form-group md:col-span-2">
          <label className="form-label">College <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              value={data.college}
              onChange={(e) => onChange('college', e.target.value)}
              className={`form-select pr-10 ${errors.college ? 'border-red-400 ring-1 ring-red-400' : ''}`}
              disabled={loadingColleges}
            >
              <option value="">
                {loadingColleges ? 'Loading colleges...' : '-- Select College --'}
              </option>
              {colleges.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          {errors.college && <p className="form-error">{errors.college}</p>}
        </div>

        {/* Branch */}
        <div className="form-group">
          <label className="form-label">Branch / Department <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              value={data.branch}
              onChange={(e) => onChange('branch', e.target.value)}
              className={`form-select pr-10 ${errors.branch ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            >
              <option value="">-- Select Branch --</option>
              {BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          {errors.branch && <p className="form-error">{errors.branch}</p>}
        </div>

        {/* Year */}
        <div className="form-group">
          <label className="form-label">Year / Semester <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              value={data.year}
              onChange={(e) => onChange('year', e.target.value)}
              className={`form-select pr-10 ${errors.year ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            >
              <option value="">-- Select Year --</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          {errors.year && <p className="form-error">{errors.year}</p>}
        </div>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <strong>Note:</strong> After selecting your college, available routes will be shown in the next step.
        Make sure to select your correct college.
      </div>
    </div>
  );
};

export default Step1BasicDetails;
