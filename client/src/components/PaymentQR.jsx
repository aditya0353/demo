import React, { useState } from 'react';
import { X, Copy, Check, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { getApiUrl } from '../config';

const PaymentQR = ({ plan, amount, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const upiId = 'adityajaiswl@paytm';
  const upiName = 'ADITYA JAISWL';

  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 5MB' });
        return;
      }

      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'Please upload an image file' });
        return;
      }

      setUploadedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
      setMessage({ type: '', text: '' });
    }
  };

  const handleUpload = async () => {
    if (!uploadedFile) {
      setMessage({ type: 'error', text: 'Please select a screenshot first' });
      return;
    }

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      
      formData.append('studentPhone', userData.phone || '');
      formData.append('studentName', userData.name || '');
      formData.append('plan', plan || userData.plan || '12hrs');
      formData.append('screenshot', uploadedFile);

      const token = localStorage.getItem('token');
      const response = await fetch(getApiUrl('/api/payments/submit'), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Payment submitted successfully! Admin will verify soon.' });
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to submit payment' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error submitting payment. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-green-500 to-emerald-600 text-white p-6 rounded-t-2xl flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold">Complete Payment</h2>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors hover:scale-110"
          >
            <X size={24} strokeWidth={2} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {message.text && (
            <div className={`p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle size={20} className="flex-shrink-0" />
              ) : (
                <AlertCircle size={20} className="flex-shrink-0" />
              )}
              <p className="text-sm">{message.text}</p>
            </div>
          )}

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-200">
            <h3 className="font-semibold text-gray-800 mb-4 text-center">Scan QR Code to Pay</h3>
            
            <div className="bg-white p-4 rounded-lg shadow-md mb-4">
              <div className="w-48 h-48 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-500 text-center px-4">QR Code<br/>Placeholder</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <p className="text-xs text-gray-600 mb-1">UPI ID</p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-gray-800">{upiId}</p>
                  <button
                    onClick={handleCopy}
                    className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    {copied ? (
                      <Check size={18} className="text-green-600" />
                    ) : (
                      <Copy size={18} className="text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border border-green-200">
                <p className="text-xs text-gray-600 mb-1">Name</p>
                <p className="font-semibold text-gray-800">{upiName}</p>
              </div>
            </div>
          </div>

          <div className="border-t-2 border-gray-200 pt-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Upload size={20} className="text-blue-600" />
              Upload Payment Screenshot
            </h3>

            {!previewUrl ? (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="text-gray-400 mb-2" size={32} />
                  <p className="text-sm text-gray-600 text-center">
                    <span className="font-semibold">Click to upload</span> screenshot
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG (MAX. 5MB)</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileSelect}
                />
              </label>
            ) : (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="Payment screenshot"
                  className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    setUploadedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!uploadedFile || uploading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  Done
                </>
              )}
            </button>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-xs text-yellow-800">
              <strong>Note:</strong> After payment, upload the screenshot and admin will verify it within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentQR;