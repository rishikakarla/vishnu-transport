import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Send, Bus, IndianRupee, Users } from 'lucide-react';

import ProgressBar from '../components/common/ProgressBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Step1BasicDetails from '../components/forms/Step1BasicDetails';
import Step2RouteSelection from '../components/forms/Step2RouteSelection';
import Step3PersonalInfo from '../components/forms/Step3PersonalInfo';
import Step4ContactInfo from '../components/forms/Step4ContactInfo';
import Step5Payment from '../components/forms/Step5Payment';
import Step6Review from '../components/forms/Step6Review';

import { collegeAPI, routeAPI, boardingPointAPI, applicationAPI } from '../api/axios';

const TOTAL_STEPS = 6;

const initialFormData = {
  // Step 1
  registrationType: 'student',
  college: '',
  branch: '',
  year: '',
  // Step 2
  route: '',
  boardingPoint: '',
  // Step 3
  fullName: '',
  registrationNumber: '',
  aadhaarNumber: '',
  gender: '',
  bloodGroup: '',
  dateOfBirth: '',
  studentEmail: '',
  'address.street': '',
  'address.city': '',
  'address.state': '',
  'address.pincode': '',
  // Step 4
  parentName: '',
  parentPhone: '',
  studentPhone: '',
  'emergencyContact.name': '',
  'emergencyContact.phone': '',
  'emergencyContact.relation': '',
  // Step 5
  paymentMode: 'UPI',
  transactionId: '',
  receiptFile: null,
  receiptPreview: '',
};

const ApplicationForm = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [colleges, setColleges] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [boardingPoints, setBoardingPoints] = useState([]);
  const [collegePayment, setCollegePayment] = useState(null);

  const [loadingColleges, setLoadingColleges] = useState(true);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [loadingPoints, setLoadingPoints] = useState(false);

  // Load colleges on mount
  useEffect(() => {
    collegeAPI.getAll()
      .then(({ data }) => setColleges(data.data || []))
      .catch(() => toast.error('Failed to load colleges'))
      .finally(() => setLoadingColleges(false));
  }, []);

  // Load routes when college selected
  useEffect(() => {
    if (!formData.college) { setRoutes([]); return; }
    setLoadingRoutes(true);
    routeAPI.getAll({ collegeId: formData.college })
      .then(({ data }) => setRoutes(data.data || []))
      .catch(() => toast.error('Failed to load routes'))
      .finally(() => setLoadingRoutes(false));
  }, [formData.college]);

  // Load boarding points when route selected
  useEffect(() => {
    if (!formData.route) { setBoardingPoints([]); return; }
    setLoadingPoints(true);
    boardingPointAPI.getAll({ routeId: formData.route })
      .then(({ data }) => setBoardingPoints(data.data || []))
      .catch(() => toast.error('Failed to load boarding points'))
      .finally(() => setLoadingPoints(false));
  }, [formData.route]);

  // Load college payment details when reaching step 5
  useEffect(() => {
    if (currentStep === 5 && formData.college && !collegePayment) {
      collegeAPI.getPaymentDetails(formData.college)
        .then(({ data }) => setCollegePayment(data.data))
        .catch(() => {});
    }
  }, [currentStep, formData.college]);

  const onChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => { const e = { ...prev }; delete e[key]; return e; });
  };

  const validate = () => {
    const e = {};
    if (currentStep === 1) {
      if (!formData.college) e.college = 'Please select a college';
      if (!formData.branch) e.branch = 'Please select a branch';
      if (!formData.year) e.year = 'Please select a year';
    }
    if (currentStep === 2) {
      if (!formData.route) e.route = 'Please select a route';
      if (!formData.boardingPoint) e.boardingPoint = 'Please select a boarding point';
    }
    if (currentStep === 3) {
      if (!formData.fullName.trim()) e.fullName = 'Full name is required';
      if (!formData.registrationNumber.trim()) e.registrationNumber = 'Registration number is required';
      if (!formData.gender) e.gender = 'Please select gender';
      if (!formData.studentEmail.trim()) e.studentEmail = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.studentEmail)) e.studentEmail = 'Invalid email format';
    }
    if (currentStep === 4) {
      if (!formData.parentName.trim()) e.parentName = 'Parent name is required';
      if (!formData.parentPhone || formData.parentPhone.length < 10) e.parentPhone = 'Valid 10-digit phone is required';
      if (!formData.studentPhone || formData.studentPhone.length < 10) e.studentPhone = 'Valid 10-digit phone is required';
    }
    if (currentStep === 5) {
      if (!formData.receiptFile) e.receipt = 'Please upload your payment receipt';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (!validate()) {
      toast.error('Please fix the errors before proceeding');
      return;
    }
    setCurrentStep((s) => Math.min(s + 1, TOTAL_STEPS));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => {
    setCurrentStep((s) => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (step) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'receiptFile' && value) {
          fd.append('receipt', value);
        } else if (key !== 'receiptPreview' && key !== 'receiptFile' && value) {
          fd.append(key, value);
        }
      });

      await applicationAPI.submit(fd);
      navigate('/application-success');
    } catch (err) {
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedRoute = routes.find((r) => r._id === formData.route);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl hover:bg-white border border-transparent hover:border-slate-200 transition-all">
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Apply for Bus Pass</h1>
            <p className="text-sm text-slate-500">Complete all steps to submit your application</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="card mb-6">
          <ProgressBar currentStep={currentStep} />
        </div>

        <div className="flex gap-6">
          {/* Main form */}
          <div className="flex-1 min-w-0">
            <div className="card">
              {/* Step content */}
              {currentStep === 1 && (
                <Step1BasicDetails
                  data={formData} onChange={onChange} errors={errors}
                  colleges={colleges} loadingColleges={loadingColleges}
                />
              )}
              {currentStep === 2 && (
                <Step2RouteSelection
                  data={formData} onChange={onChange} errors={errors}
                  routes={routes} boardingPoints={boardingPoints}
                  loadingRoutes={loadingRoutes} loadingPoints={loadingPoints}
                />
              )}
              {currentStep === 3 && (
                <Step3PersonalInfo data={formData} onChange={onChange} errors={errors} />
              )}
              {currentStep === 4 && (
                <Step4ContactInfo data={formData} onChange={onChange} errors={errors} />
              )}
              {currentStep === 5 && (
                <Step5Payment
                  data={formData} onChange={onChange} errors={errors}
                  collegePayment={collegePayment}
                  fare={selectedRoute?.fare}
                />
              )}
              {currentStep === 6 && (
                <Step6Review
                  data={formData} colleges={colleges} routes={routes}
                  boardingPoints={boardingPoints} onGoToStep={goToStep}
                />
              )}

              {/* Navigation buttons */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className="btn-secondary"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                <span className="text-sm text-slate-400 font-medium">
                  Step {currentStep} of {TOTAL_STEPS}
                </span>

                {currentStep < TOTAL_STEPS ? (
                  <button type="button" onClick={nextStep} className="btn-primary">
                    Next Step
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="btn-primary bg-emerald-600 hover:bg-emerald-700"
                  >
                    {submitting ? <LoadingSpinner size="sm" /> : <Send className="w-4 h-4" />}
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Sticky sidebar summary */}
          <div className="hidden lg:block w-72">
            <div className="sticky top-6 space-y-4">
              {/* Route Info */}
              {selectedRoute ? (
                <div className="card">
                  <h3 className="font-semibold text-slate-800 mb-3 text-sm flex items-center gap-2">
                    <Bus className="w-4 h-4 text-primary-600" /> Selected Route
                  </h3>
                  <div className="space-y-2.5">
                    <div>
                      <p className="text-xs text-slate-500">Route</p>
                      <p className="font-semibold text-slate-800 text-sm">{selectedRoute.routeName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-emerald-600" />
                      <div>
                        <p className="text-xs text-slate-500">Fare</p>
                        <p className="font-bold text-emerald-700">₹{selectedRoute.fare?.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-500" />
                      <div>
                        <p className="text-xs text-slate-500">Available Seats</p>
                        <p className="font-bold text-blue-700">{selectedRoute.availableSeats}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="card text-center py-6">
                  <Bus className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">Route details will appear here once selected</p>
                </div>
              )}

              {/* Step checklist */}
              <div className="card">
                <h3 className="font-semibold text-slate-800 mb-3 text-sm">Application Steps</h3>
                <div className="space-y-2">
                  {['Basic Details', 'Route Selection', 'Personal Info', 'Contact Info', 'Payment', 'Review'].map((s, i) => (
                    <div key={s} className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        i + 1 < currentStep ? 'bg-emerald-100 text-emerald-600' :
                        i + 1 === currentStep ? 'bg-primary-100 text-primary-600' :
                        'bg-slate-100 text-slate-400'
                      }`}>
                        {i + 1 < currentStep ? '✓' : i + 1}
                      </div>
                      <span className={`text-xs font-medium ${
                        i + 1 <= currentStep ? 'text-slate-700' : 'text-slate-400'
                      }`}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationForm;
