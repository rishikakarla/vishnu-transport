import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Bus, Clock, ArrowRight, Home } from 'lucide-react';

const ApplicationSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full text-center">
        {/* Success animation */}
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
          <CheckCircle className="w-12 h-12 text-emerald-600" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-3">Application Submitted!</h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          Your bus pass application has been submitted successfully.
          You will be notified once it is reviewed by the coordinator.
        </p>

        {/* Status timeline */}
        <div className="card mb-6 text-left">
          <h2 className="font-semibold text-slate-800 mb-4">What happens next?</h2>
          <div className="space-y-4">
            {[
              { icon: CheckCircle, label: 'Application Submitted', desc: 'Your application has been received.', done: true },
              { icon: Clock, label: 'Coordinator Review', desc: 'Bus coordinator will verify your application.', done: false },
              { icon: Clock, label: 'Payment Verification', desc: 'Accounts team will verify your payment receipt.', done: false },
              { icon: Bus, label: 'Seat Allotment', desc: 'Your seat will be allotted on approval!', done: false },
            ].map(({ icon: Icon, label, desc, done }, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  done ? 'bg-emerald-100' : 'bg-slate-100'
                }`}>
                  <Icon className={`w-4 h-4 ${done ? 'text-emerald-600' : 'text-slate-400'}`} />
                </div>
                <div>
                  <p className={`font-semibold text-sm ${done ? 'text-emerald-700' : 'text-slate-700'}`}>{label}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status badge */}
        <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
          <Clock className="w-4 h-4" />
          Status: Pending Verification
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            <Home className="w-4 h-4" />
            Go to Dashboard
          </button>
          <button
            onClick={() => navigate('/my-application')}
            className="btn-secondary"
          >
            View Application
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationSuccess;
