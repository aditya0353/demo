import { useState, useEffect } from 'react';
import { Upload, X, CheckCircle, AlertCircle, Camera } from 'lucide-react';

const PaymentSubmission = ({ onClose, plan, userPhone, userName }) => {
  const [selectedPlan, setSelectedPlan] = useState(plan || '');
  const [screenshot, setScreenshot] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get user data from localStorage if not passed as props
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Pre-select plan if passed as prop
      if (plan) {
        setSelectedPlan(plan);
      }
    }
  }, [plan]);

  const plans = [
    { id: '6hrs', name: '6 Hours/Day', price: 200, hours: 6 },
    { id: '12hrs', name: '12 Hours/Day', price: 350, hours: 12 },
    { id: '24hrs', name: '24 Hours/Day', price: 500, hours: 24 }
  ];

  const handleFileChange = (e) => {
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

      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedPlan) {
      setMessage({ type: 'error', text: 'Please select a plan' });
      return;
    }

    if (!screenshot) {
      setMessage({ type: 'error', text: 'Please upload payment screenshot' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const reader = new FileReader();
      reader.readAsDataURL(screenshot);
      
      reader.onloadend = async () => {
        const base64Screenshot = reader.result;
        const selectedPlanData = plans.find(p => p.id === selectedPlan);

        const token = localStorage.getItem('token');
        
        // Use props or fallback to localStorage user data
        const submitName = userName || user?.name || 'Unknown';
        const submitPhone = userPhone || user?.phone || 'Unknown';

        const response = await fetch('http://localhost:5000/api/payments/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            studentName: submitName,
            studentPhone: submitPhone,
            plan: selectedPlan,
            planHours: selectedPlanData.hours,
            amount: selectedPlanData.price,
            screenshot: base64Screenshot
          })
        });

        const data = await response.json();

        if (data.success) {
          setMessage({ 
            type: 'success', 
            text: '✅ Payment submitted successfully! Admin will verify soon.' 
          });
          
          setTimeout(() => {
            onClose();
            window.location.reload();
          }, 2000);
        } else {
          setMessage({ type: 'error', text: data.message || 'Failed to submit payment' });
        }
      };
    } catch (error) {
      console.error('Payment submission error:', error);
      setMessage({ type: 'error', text: 'Failed to submit payment. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const selectedPlanData = plans.find(p => p.id === selectedPlan);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Submit Payment</h2>
              <p className="text-blue-100 text-sm">Upload your payment screenshot</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Plan Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Plan *
            </label>
            <div className="grid gap-3">
              {plans.map((planOption) => (
                <button
                  key={planOption.id}
                  type="button"
                  onClick={() => setSelectedPlan(planOption.id)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    selectedPlan === planOption.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`font-semibold ${
                        selectedPlan === planOption.id ? 'text-blue-700' : 'text-gray-700'
                      }`}>
                        {planOption.name}
                      </p>
                      <p className="text-sm text-gray-600">{planOption.hours} hours access per day</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${
                        selectedPlan === planOption.id ? 'text-blue-600' : 'text-gray-900'
                      }`}>
                        ₹{planOption.price}
                      </p>
                      <p className="text-xs text-gray-500">per month</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Details */}
          {selectedPlanData && (
            <div className="mb-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-3">Payment Details:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-700">Plan:</span>
                  <span className="font-semibold text-gray-900">{selectedPlanData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Amount to Pay:</span>
                  <span className="font-bold text-blue-600 text-lg">₹{selectedPlanData.price}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-blue-200">
                <p className="text-xs text-gray-600 mb-2">Pay to:</p>
                <p className="font-mono text-sm font-semibold text-gray-900">UPI: adityajaiswl@paytm</p>
                <p className="font-mono text-sm font-semibold text-gray-900">Name: ADITYA JAISWL</p>
              </div>
            </div>
          )}

          {/* Screenshot Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Screenshot *
            </label>
            
            {!previewUrl ? (
              <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Camera className="w-12 h-12 text-gray-400 mb-3" />
                <p className="text-gray-600 font-medium mb-1">Click to upload screenshot</p>
                <p className="text-sm text-gray-500">PNG, JPG up to 5MB</p>
              </label>
            ) : (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="Payment Screenshot"
                  className="w-full max-h-64 object-contain border-2 border-gray-200 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setScreenshot(null);
                    setPreviewUrl('');
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition"
                  aria-label="Remove screenshot"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Message */}
          {message.text && (
            <div className={`mb-4 p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span className="text-sm font-medium">{message.text}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !selectedPlan || !screenshot}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Submit Payment
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-gray-500 text-center mt-4">
            Your payment will be verified by admin within 24 hours
          </p>
        </form>
      </div>
    </div>
  );
};

export default PaymentSubmission;