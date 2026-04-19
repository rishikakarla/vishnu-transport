import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { number: 1, label: 'Basic Details' },
  { number: 2, label: 'Route Selection' },
  { number: 3, label: 'Personal Info' },
  { number: 4, label: 'Contact Info' },
  { number: 5, label: 'Payment' },
  { number: 6, label: 'Review' },
];

const ProgressBar = ({ currentStep }) => {
  return (
    <div className="w-full">
      {/* Desktop full bar */}
      <div className="hidden md:flex items-center">
        {STEPS.map((step, index) => (
          <React.Fragment key={step.number}>
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                  step.number < currentStep
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-200'
                    : step.number === currentStep
                    ? 'bg-primary-600 text-white ring-4 ring-primary-100 shadow-lg shadow-primary-200'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {step.number < currentStep ? <Check className="w-5 h-5" /> : step.number}
              </div>
              <span
                className={`mt-2 text-xs font-medium whitespace-nowrap ${
                  step.number <= currentStep ? 'text-primary-700' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div className="flex-1 h-1 mx-2 rounded-full overflow-hidden bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    step.number < currentStep ? 'bg-primary-600 w-full' : 'w-0'
                  }`}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Mobile compact progress */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-primary-700">
            Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1]?.label}
          </span>
          <span className="text-xs text-slate-500">{Math.round(((currentStep - 1) / (STEPS.length - 1)) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full progress-bar-animated transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
        {/* Step pills */}
        <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className={`flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                step.number < currentStep
                  ? 'bg-primary-100 text-primary-700'
                  : step.number === currentStep
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {step.number < currentStep ? '✓' : step.number} {step.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
