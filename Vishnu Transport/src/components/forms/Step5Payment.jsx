import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { CreditCard, Upload, FileText, X, CheckCircle, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const PAYMENT_MODES = ['UPI', 'NEFT', 'IMPS', 'Cash', 'Cheque'];

const Step5Payment = ({ data, onChange, errors, collegePayment, fare }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      onChange('receiptFile', file);
      onChange('receiptPreview', URL.createObjectURL(file));
    }
  }, [onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
  });

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Payment Details</h2>
          <p className="text-sm text-slate-500">Make payment and upload your receipt</p>
        </div>
      </div>

      {/* Amount due */}
      <div className="bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl p-5 text-white">
        <p className="text-sm opacity-80 mb-1">Amount Due</p>
        <p className="text-4xl font-bold">₹{fare?.toLocaleString('en-IN') || '0'}</p>
        <p className="text-xs opacity-70 mt-1">Bus Pass Fee (Monthly)</p>
      </div>

      {/* Payment options */}
      {collegePayment && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* QR Code */}
          {collegePayment.qrCodeUrl && (
            <div className="card text-center">
              <h3 className="font-semibold text-slate-800 mb-3 text-sm">Scan & Pay (UPI)</h3>
              <div className="w-40 h-40 mx-auto bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center">
                <img
                  src={collegePayment.qrCodeUrl}
                  alt="Payment QR Code"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hidden w-full h-full flex-col items-center justify-center text-slate-400">
                  <CreditCard className="w-8 h-8 mb-2" />
                  <span className="text-xs">QR not available</span>
                </div>
              </div>
              {collegePayment.bankDetails?.upiId && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className="text-xs text-slate-600 font-mono bg-slate-100 px-3 py-1.5 rounded-lg">
                    {collegePayment.bankDetails.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(collegePayment.bankDetails.upiId)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <Copy className="w-4 h-4 text-slate-500" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Bank Details */}
          {collegePayment.bankDetails?.accountNumber && (
            <div className="card">
              <h3 className="font-semibold text-slate-800 mb-3 text-sm">Bank Transfer</h3>
              <div className="space-y-2.5">
                {[
                  { label: 'Bank Name', value: collegePayment.bankDetails.bankName },
                  { label: 'Account Name', value: collegePayment.bankDetails.accountHolderName },
                  { label: 'Account Number', value: collegePayment.bankDetails.accountNumber },
                  { label: 'IFSC Code', value: collegePayment.bankDetails.ifscCode },
                ].map(({ label, value }) => value ? (
                  <div key={label} className="flex items-start justify-between gap-2">
                    <span className="text-xs text-slate-500 font-medium min-w-0 flex-shrink-0">{label}</span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm font-semibold text-slate-800 font-mono text-right truncate">{value}</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(value)}
                        className="p-1 rounded hover:bg-slate-100 transition-colors flex-shrink-0"
                      >
                        <Copy className="w-3 h-3 text-slate-400" />
                      </button>
                    </div>
                  </div>
                ) : null)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Payment mode */}
      <div className="form-group">
        <label className="form-label">Payment Mode <span className="text-red-500">*</span></label>
        <div className="flex flex-wrap gap-2">
          {PAYMENT_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChange('paymentMode', mode)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                data.paymentMode === mode
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-slate-200 text-slate-600 hover:border-primary-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction ID */}
      <div className="form-group">
        <label className="form-label">Transaction / Reference ID</label>
        <input
          type="text"
          value={data.transactionId || ''}
          onChange={(e) => onChange('transactionId', e.target.value)}
          className="form-input font-mono"
          placeholder="Enter UPI/Transaction reference ID"
        />
      </div>

      {/* Receipt Upload */}
      <div className="form-group">
        <label className="form-label">Upload Payment Receipt <span className="text-red-500">*</span></label>
        <p className="text-xs text-slate-500 mb-2">Upload screenshot of payment confirmation (JPG, PNG, PDF, max 5MB)</p>

        {!data.receiptFile ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'
            } ${errors.receipt ? 'border-red-400 bg-red-50' : ''}`}
          >
            <input {...getInputProps()} />
            <Upload className={`w-8 h-8 mx-auto mb-3 ${isDragActive ? 'text-primary-500' : 'text-slate-400'}`} />
            <p className="text-sm font-medium text-slate-700">
              {isDragActive ? 'Drop your file here' : 'Drag & drop or click to upload'}
            </p>
            <p className="text-xs text-slate-400 mt-1">JPG, PNG, WEBP, PDF • Max 5MB</p>
          </div>
        ) : (
          <div className="border-2 border-emerald-300 bg-emerald-50 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {data.receiptFile.type === 'application/pdf' ? (
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-red-600" />
                  </div>
                ) : (
                  <img
                    src={data.receiptPreview}
                    alt="Receipt preview"
                    className="w-16 h-16 object-cover rounded-xl border border-slate-200"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <p className="font-medium text-emerald-700 text-sm">File uploaded successfully</p>
                </div>
                <p className="text-xs text-slate-600 truncate">{data.receiptFile.name}</p>
                <p className="text-xs text-slate-400">{(data.receiptFile.size / 1024).toFixed(0)} KB</p>
              </div>
              <button
                type="button"
                onClick={() => { onChange('receiptFile', null); onChange('receiptPreview', ''); }}
                className="p-1.5 rounded-lg hover:bg-red-100 transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4 text-red-500" />
              </button>
            </div>
          </div>
        )}
        {errors.receipt && <p className="form-error">{errors.receipt}</p>}
      </div>

      {/* Important note */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <strong>Important:</strong> Keep your payment receipt safe. It will be verified by the accounts team.
        Application will be rejected if payment proof is unclear or does not match the amount.
      </div>
    </div>
  );
};

export default Step5Payment;
